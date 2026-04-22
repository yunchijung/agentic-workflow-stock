// I-4 §D — KMS CMKs. Rotation annual. HR-10 seam: broker credential envelope encryption.

resource "aws_kms_key" "db" {
  description             = "CMK for RDS storage encryption (stockapp ${var.environment})."
  deletion_window_in_days = 30
  enable_key_rotation     = true
}

resource "aws_kms_alias" "db" {
  name          = "alias/stockapp-${var.environment}-db"
  target_key_id = aws_kms_key.db.key_id
}

// Dedicated CMK for broker credentials. Separate blast radius from DB CMK.
resource "aws_kms_key" "broker_creds" {
  description             = "CMK for envelope-encrypting broker OAuth tokens (HR-10)."
  deletion_window_in_days = 30
  enable_key_rotation     = true
  policy                  = data.aws_iam_policy_document.broker_creds_key.json
}

resource "aws_kms_alias" "broker_creds" {
  name          = "alias/stockapp-${var.environment}-broker-creds"
  target_key_id = aws_kms_key.broker_creds.key_id
}

data "aws_caller_identity" "current" {}

data "aws_iam_policy_document" "broker_creds_key" {
  statement {
    sid    = "EnableRoot"
    effect = "Allow"
    principals {
      type        = "AWS"
      identifiers = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"]
    }
    actions   = ["kms:*"]
    resources = ["*"]
  }
  statement {
    sid    = "AllowAppRoleEncryptDecrypt"
    effect = "Allow"
    principals {
      type        = "AWS"
      identifiers = [aws_iam_role.ecs_task.arn]
    }
    actions   = ["kms:Encrypt", "kms:Decrypt", "kms:GenerateDataKey"]
    resources = ["*"]
  }
}
