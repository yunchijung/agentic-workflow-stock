// I-4 §D — RDS PostgreSQL 16 + TimescaleDB param group + KMS encryption + multi-AZ.

resource "aws_db_subnet_group" "pg" {
  name       = "stockapp-${var.environment}-pg"
  subnet_ids = aws_subnet.private[*].id
}

resource "aws_db_parameter_group" "pg16_timescale" {
  name   = "stockapp-${var.environment}-pg16-timescale"
  family = "postgres16"

  parameter {
    name         = "shared_preload_libraries"
    value        = "timescaledb"
    apply_method = "pending-reboot"
  }

  parameter {
    name  = "rds.force_ssl"
    value = "1"
  }
}

resource "aws_security_group" "db" {
  name        = "stockapp-${var.environment}-db-sg"
  description = "Postgres ingress from ECS tasks only."
  vpc_id      = aws_vpc.main.id

  ingress {
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = [aws_security_group.ecs_tasks.id]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_db_instance" "pg" {
  identifier                 = "stockapp-${var.environment}-pg"
  engine                     = "postgres"
  engine_version             = "16.3"
  instance_class             = var.db_instance_class
  allocated_storage          = var.db_allocated_storage_gb
  max_allocated_storage      = var.db_allocated_storage_gb * 4
  db_subnet_group_name       = aws_db_subnet_group.pg.name
  parameter_group_name       = aws_db_parameter_group.pg16_timescale.name
  vpc_security_group_ids     = [aws_security_group.db.id]
  multi_az                   = var.environment == "prod"
  storage_encrypted          = true
  kms_key_id                 = aws_kms_key.db.arn
  backup_retention_period    = var.environment == "prod" ? 30 : 7
  deletion_protection        = var.environment == "prod"
  auto_minor_version_upgrade = true
  performance_insights_enabled = true
  # Credentials managed by AWS Secrets Manager (HR-10 seam).
  manage_master_user_password = true
  username                    = "stockapp_admin"
  skip_final_snapshot         = var.environment != "prod"
}
