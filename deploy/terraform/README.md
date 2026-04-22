# Terraform — Stock Analysis Platform (AWS Seoul)

## Scope
VPC + 3 AZ subnets + NAT + RDS PostgreSQL 16 (TimescaleDB) + ElastiCache Redis 7 + ECS Fargate + ALB + KMS CMKs.

## Residency
ADR-056: **ap-northeast-2 only**. `main.tf` contains a `null_resource.residency_guard` precondition that fails `terraform plan` for any other region.

## Prerequisites
- Terraform >= 1.7.0
- AWS CLI with a profile that has admin on a dedicated ops account (never the shared audit account)
- Pre-created S3 bucket `stockapp-tfstate-apne2` and DynamoDB table `stockapp-tflock` (bootstrap via `deploy/terraform/bootstrap/` — not in this skeleton)

## Usage
```bash
cd deploy/terraform
terraform init
terraform workspace new dev || terraform workspace select dev
terraform plan -var environment=dev -out=tf.plan
terraform apply tf.plan
```

## Post-apply
1. Put DART / KIS / HyperCLOVA X / Claude API keys into AWS Secrets Manager, encrypted with `alias/stockapp-dev-broker-creds`.
2. Push web + api Docker images to ECR (done by `.github/workflows/deploy.yml`).
3. Trigger the deploy workflow with `environment=dev`.

## Secrets posture
- **No credentials** live in any `.tf` file.
- RDS master user password is managed by Secrets Manager via `manage_master_user_password = true`.
- Application-level secrets (API keys) are referenced by ARN from ECS task definitions; runtime IAM role gates access.

## HR closure
- HR-10 (broker credential storage): satisfied by dedicated `aws_kms_key.broker_creds` + IAM role-scoped decrypt.
- HR-05 (data residency): ap-northeast-2 enforced at plan time.
