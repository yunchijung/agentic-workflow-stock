/* eslint-env node */
/**
 * Portfolio monorepo ESLint config.
 *
 * Custom rule `no-raw-money-math` blocks `+ - * /` on identifiers
 * whose name matches known money-field patterns. Forces use of the
 * `Money` wrapper in src/portfolio/money/decimal.ts.
 *
 * Rationale: R-2 §8.2 Risk #9 + P-1 Sprint 1 risk — decimal precision.
 */
const MONEY_IDENT_RE =
  /(^|_)(price|amount|cost|value|balance|total|krw|usd|fee|tax|cash|pnl)($|_)/i;

/** @type {import('eslint').Rule.RuleModule} */
const noRawMoneyMath = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow raw arithmetic on monetary identifiers; use Money wrapper.",
    },
    schema: [],
    messages: {
      rawMath:
        "Raw arithmetic on monetary identifier '{{name}}'. Use Money.of(...).add/.minus/.times/.dividedBy instead (src/portfolio/money/decimal.ts).",
    },
  },
  create(context) {
    function moneyNameOf(node) {
      if (!node) return null;
      // Direct identifier: `price`, `totalKrw`
      if (node.type === "Identifier" && MONEY_IDENT_RE.test(node.name)) {
        return node.name;
      }
      // Property access: `obj.price`, `holding.totalKrw`, `order.fee`
      if (node.type === "MemberExpression") {
        const prop = node.property;
        // e.g., `obj.price` (non-computed) → prop is Identifier
        if (!node.computed && prop && prop.type === "Identifier" && MONEY_IDENT_RE.test(prop.name)) {
          return prop.name;
        }
        // e.g., `obj["price"]` (computed literal) → prop is Literal string
        if (node.computed && prop && prop.type === "Literal" && typeof prop.value === "string" && MONEY_IDENT_RE.test(prop.value)) {
          return prop.value;
        }
      }
      // Chained call: `foo().price` — unwrap one level conservatively
      if (node.type === "ChainExpression") {
        return moneyNameOf(node.expression);
      }
      return null;
    }
    function checkAndReport(node, sideNode) {
      const name = moneyNameOf(sideNode);
      if (name) {
        context.report({
          node,
          messageId: "rawMath",
          data: { name },
        });
        return true;
      }
      return false;
    }
    return {
      BinaryExpression(node) {
        if (!["+", "-", "*", "/", "%"].includes(node.operator)) return;
        // Report at most once per expression, but prefer whichever side matches.
        if (!checkAndReport(node, node.left)) checkAndReport(node, node.right);
      },
      AssignmentExpression(node) {
        // `obj.price += 100`, `totalKrw *= rate`
        if (!["+=", "-=", "*=", "/=", "%="].includes(node.operator)) return;
        checkAndReport(node, node.left);
      },
      UpdateExpression(node) {
        // `price++`, `obj.price--`
        checkAndReport(node, node.argument);
      },
    };
  },
};

module.exports = {
  root: true,
  parser: "@typescript-eslint/parser",
  parserOptions: { ecmaVersion: 2022, sourceType: "module" },
  plugins: ["@typescript-eslint", "local-rules"],
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
  ],
  rules: {
    "local-rules/no-raw-money-math": "error",
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/explicit-module-boundary-types": "warn",
    "no-console": ["warn", { allow: ["warn", "error"] }],
  },
  ignorePatterns: ["dist", "node_modules", "coverage", "*.sql"],
  // `local-rules` plugin is wired via eslint-plugin-local-rules in CI;
  // the rule object above is exported for that plugin to pick up.
  overrides: [
    {
      files: ["tests/**/*.ts"],
      rules: {
        "@typescript-eslint/no-explicit-any": "off",
      },
    },
  ],
};

module.exports.rules = module.exports.rules || {};
module.exports.localRules = { "no-raw-money-math": noRawMoneyMath };
