# ISMS-P Baseline Control Checklist (I-4 §G)

Status legend: **READY** (evidence already in repo/infra) · **NEEDS EVIDENCE** (control exists, artifact missing) · **DEFERRED** (post-launch)

## 1. Management framework
| Control | Status | Evidence |
|---------|--------|----------|
| 1.1 Information security policy                 | NEEDS EVIDENCE | Draft in `docs/policy/infosec-policy.md` — CEO signature pending |
| 1.2 DPO (개인정보보호책임자) designation           | NEEDS EVIDENCE | HR-10 item — person to be appointed pre-launch |
| 1.3 Annual risk assessment                      | DEFERRED       | First assessment scheduled post-launch + 90d |

## 2. Physical controls
| 2.1 Data center physical access | READY | AWS SOC 2 report referenced |
| 2.2 Office physical access      | NEEDS EVIDENCE | Badge logs — startup office TBD |

## 3. Network / perimeter
| 3.1 Segmentation (public/private subnets) | READY | `deploy/terraform/vpc.tf` |
| 3.2 WAF in front of ALB                   | NEEDS EVIDENCE | AWS WAF ACL to be attached pre-launch |
| 3.3 TLS everywhere (1.2+, HSTS)           | READY | ALB listener config + Next.js headers |

## 4. Access control
| 4.1 IAM least privilege                  | READY | `deploy/terraform/ecs.tf` role definitions |
| 4.2 MFA for human IAM                    | NEEDS EVIDENCE | IAM account policy — to be asserted via Access Analyzer |
| 4.3 Break-glass account with audit trail | NEEDS EVIDENCE | Runbook to be drafted |

## 5. Encryption
| 5.1 At-rest (RDS KMS, Redis KMS, S3)     | READY | RDS `storage_encrypted=true`, ElastiCache `at_rest_encryption_enabled` |
| 5.2 In-transit (TLS 1.2+)                | READY | Redis `transit_encryption_enabled`, ALB HTTPS-only |
| 5.3 Broker credential envelope           | READY | `aws_kms_key.broker_creds` (HR-10) |
| 5.4 Annual CMK rotation                  | READY | `enable_key_rotation = true` on all CMKs |

## 6. Logging / audit
| 6.1 CloudTrail enabled org-wide          | NEEDS EVIDENCE | Terraform module `deploy/terraform/audit/` deferred to Sprint 7 |
| 6.2 App audit log (auth, admin actions)  | NEEDS EVIDENCE | `packages/audit/` module exists; Grafana dashboard pending |
| 6.3 Log retention 1 year                 | NEEDS EVIDENCE | CloudWatch log group retention not yet set |

## 7. Incident response
| 7.1 IR runbook                           | NEEDS EVIDENCE | See `deploy/PRODUCTION-READINESS.md` §5 |
| 7.2 Tabletop exercise                    | DEFERRED       | Schedule 1 week before launch |

## 8. PIPA-specific
| 8.1 Consent ledger (I-1 schema)          | READY | I-1 deliverable |
| 8.2 Right-to-delete flow                 | NEEDS EVIDENCE | Endpoint spec exists, UI deferred to Sprint 7 |
| 8.3 Cross-border data transfer ban       | READY | ADR-056 + residency_guard in Terraform |

## Scorecard
- READY: 11
- NEEDS EVIDENCE: 12
- DEFERRED: 3
- Baseline pass ratio (READY / total): **42%**. Target for launch (HR-06): **≥ 90% of READY+NEEDS EVIDENCE controls have artifacts checked in or linked**.
