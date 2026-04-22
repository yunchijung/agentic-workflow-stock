// I-4 §D — Terraform root module (AWS Seoul only; ADR-056 data residency).
// Backend: remote S3 state + DynamoDB lock. Bucket/table created out of band.

terraform {
  required_version = ">= 1.7.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.40"
    }
  }

  backend "s3" {
    bucket         = "stockapp-tfstate-apne2"
    key            = "prod/terraform.tfstate"
    region         = "ap-northeast-2"
    dynamodb_table = "stockapp-tflock"
    encrypt        = true
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "stock-analysis-platform"
      Environment = var.environment
      Residency   = "kr-only"           // ADR-056
      ManagedBy   = "terraform"
    }
  }
}

// Hard guard: any attempt to deploy outside ap-northeast-2 fails plan.
resource "null_resource" "residency_guard" {
  lifecycle {
    precondition {
      condition     = var.aws_region == "ap-northeast-2"
      error_message = "ADR-056: data residency requires ap-northeast-2 (Seoul)."
    }
  }
}
