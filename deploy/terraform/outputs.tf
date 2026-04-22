// I-4 §D — Outputs consumed by deploy.yml (ECS service updates) and operators.

output "vpc_id"             { value = aws_vpc.main.id }
output "private_subnet_ids" { value = aws_subnet.private[*].id }
output "public_subnet_ids"  { value = aws_subnet.public[*].id }
output "alb_dns_name"       { value = aws_lb.main.dns_name }
output "rds_endpoint"       { value = aws_db_instance.pg.endpoint }
output "redis_endpoint"     { value = aws_elasticache_replication_group.redis.primary_endpoint_address }
output "kms_broker_creds_arn" { value = aws_kms_key.broker_creds.arn }
output "ecs_cluster_name"   { value = aws_ecs_cluster.main.name }
