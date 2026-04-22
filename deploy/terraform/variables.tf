// I-4 §D — Shared variables.

variable "aws_region" {
  description = "AWS region. Locked to ap-northeast-2 by residency_guard."
  type        = string
  default     = "ap-northeast-2"
}

variable "environment" {
  description = "Deployment environment (dev|staging|prod)."
  type        = string
  default     = "dev"
  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be one of dev, staging, prod."
  }
}

variable "vpc_cidr" {
  description = "Primary VPC CIDR."
  type        = string
  default     = "10.20.0.0/16"
}

variable "az_count" {
  description = "Number of AZs (must be 3 for RDS multi-AZ + ALB)."
  type        = number
  default     = 3
}

variable "db_instance_class" {
  description = "RDS instance class for PostgreSQL 16."
  type        = string
  default     = "db.m6g.large"
}

variable "db_allocated_storage_gb" {
  description = "Initial allocated storage."
  type        = number
  default     = 100
}

variable "redis_node_type" {
  description = "ElastiCache node type."
  type        = string
  default     = "cache.t4g.small"
}

variable "web_desired_count" {
  description = "ECS desired task count for web."
  type        = number
  default     = 2
}

variable "api_desired_count" {
  description = "ECS desired task count for api."
  type        = number
  default     = 2
}
