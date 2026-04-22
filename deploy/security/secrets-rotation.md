# Secrets Rotation Playbook (I-4 §G)

## Registry of secrets
| Secret | Store | Consumer | Rotation | Owner |
|--------|-------|----------|----------|-------|
| DART API key                  | Secrets Manager `stockapp/dart-api-key`        | api (DART ingester)       | Annual (vendor policy) | Data team |
| KIS App Key + App Secret      | Secrets Manager `stockapp/kis-app-*`           | api (KIS broker adapter)  | Per KIS rotation notice (~6mo) | Broker team |
| HyperCLOVA X API key          | Secrets Manager `stockapp/hyperclova-key`      | api (LLM provider)        | Per Naver Cloud rotation window | Platform |
| Claude API key                | Secrets Manager `stockapp/claude-key`          | api (LLM fallback)        | Quarterly | Platform |
| RDS master password           | RDS-managed (Secrets Manager)                  | api (runtime)             | 90d (automatic) | Platform |
| Redis AUTH token              | Secrets Manager `stockapp/redis-auth`          | api, web                  | 90d | Platform |
| Broker user OAuth tokens      | DynamoDB envelope-encrypted via `alias/stockapp-*-broker-creds` | api (user portfolio sync) | Per user session (hours) | User |
| KMS CMK (all aliases)         | AWS KMS                                        | n/a                        | **Annual** (`enable_key_rotation = true`) | Platform |

## Procedure (example: KIS App Secret rotation)
1. Receive new secret via KIS developer console (out-of-band, 2FA required).
2. `aws secretsmanager put-secret-value --secret-id stockapp/kis-app-secret --secret-string <new>` — creates new version marked `AWSPENDING`.
3. In a staging task, exercise the KIS adapter with the new version. If healthy, promote:
   `aws secretsmanager update-secret-version-stage --secret-id ... --version-stage AWSCURRENT --move-to-version-id <new>`.
4. Force a rolling ECS deployment: `aws ecs update-service --cluster stockapp-prod --service stockapp-api --force-new-deployment`.
5. After 24h of green metrics, delete the previous `AWSPREVIOUS` version.
6. Log the rotation in `docs/ops/rotation-log.md` with date + operator.

## Incident rotation (compromise)
- Declare P1, page on-call.
- Rotate within 1h; all services restarted.
- If broker OAuth token compromise, also flip DART/KIS user flag to revoke the session server-side.
- Run `packages/audit/` forensics query for the affected `secret_id` over the last 30d.
