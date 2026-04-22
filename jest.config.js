/** @type {import('jest').Config} */
// Two-project setup after I-2 Part A:
//   node:  existing tests (feature-registry, gate, money, db)
//   jsdom: UI tests under tests/portfolio/ui/ (React Testing Library)
module.exports = {
  rootDir: ".",
  collectCoverageFrom: [
    "src/portfolio/**/*.ts",
    "packages/shared/**/*.ts",
    "apps/web/**/*.{ts,tsx}",
    "!**/*.d.ts",
    "!apps/web/next.config.js",
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 75,
      lines: 75,
      statements: 75,
    },
  },
  moduleNameMapper: {
    "^@shared/(.*)$": "<rootDir>/packages/shared/$1",
  },
  projects: [
    {
      displayName: "node",
      preset: "ts-jest",
      testEnvironment: "node",
      testMatch: [
        "<rootDir>/tests/portfolio/feature-registry/**/*.test.ts",
        "<rootDir>/tests/portfolio/gate/**/*.test.ts",
        "<rootDir>/tests/portfolio/money/**/*.test.ts",
        "<rootDir>/tests/portfolio/db/**/*.test.ts",
      ],
      moduleNameMapper: {
        "^@shared/(.*)$": "<rootDir>/packages/shared/$1",
      },
    },
    {
      displayName: "jsdom",
      preset: "ts-jest",
      testEnvironment: "jsdom",
      testMatch: ["<rootDir>/tests/portfolio/ui/**/*.test.tsx"],
      setupFilesAfterEach: ["<rootDir>/tests/jest-dom.setup.ts"],
      transform: {
        "^.+\\.(ts|tsx)$": [
          "ts-jest",
          {
            tsconfig: {
              jsx: "react-jsx",
              esModuleInterop: true,
              module: "commonjs",
              target: "ES2022",
              lib: ["ES2022", "DOM", "DOM.Iterable"],
              strict: true,
            },
          },
        ],
      },
      moduleNameMapper: {
        "^@shared/(.*)$": "<rootDir>/packages/shared/$1",
      },
    },
  ],
};
