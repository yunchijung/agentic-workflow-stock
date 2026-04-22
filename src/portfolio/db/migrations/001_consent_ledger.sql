-- ============================================================================
-- Migration 001 — PIPA Consent Ledger
-- Target: PostgreSQL 16 (AWS RDS, Seoul — ap-northeast-2)
-- References:
--   - arch §5.2 (WORM audit log)
--   - arch §7.2 (ISMS-P baseline)
--   - FEAT-25 Consent Center
--   - HR-07 minor-age guardian consent (deferred to Sprint 1 start)
-- PIPA (개인정보 보호법) requires:
--   1. Explicit, granular, purpose-bound consent.
--   2. Revocability with audit trail.
--   3. Retention bounded by a stated `retention_until`.
--   4. Tamper-evident audit hash per row.
-- ============================================================================

CREATE TYPE consent_type AS ENUM (
    'identity',
    'broker_credentials',
    'portfolio_data',
    'advisory_notice',
    'marketing'
);

CREATE TABLE consent_ledger (
    id              BIGSERIAL    PRIMARY KEY,
    user_id         UUID         NOT NULL,
    consent_type    consent_type NOT NULL,
    purpose         TEXT         NOT NULL,
    granted_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    revoked_at      TIMESTAMPTZ  NULL,
    retention_until TIMESTAMPTZ  NOT NULL,
    version         TEXT         NOT NULL,  -- consent-text version, e.g. "2026-04-v1"
    audit_hash      CHAR(64)     NOT NULL,  -- SHA-256 over (user_id,type,purpose,granted_at,version)

    CONSTRAINT consent_revoke_after_grant
        CHECK (revoked_at IS NULL OR revoked_at >= granted_at),
    CONSTRAINT consent_retention_after_grant
        CHECK (retention_until >= granted_at)
);

-- Fast look-ups: "what active consents does user X hold?"
CREATE INDEX idx_consent_ledger_user_active
    ON consent_ledger (user_id, consent_type)
    WHERE revoked_at IS NULL;

-- Retention sweeper: find expired consents to purge.
CREATE INDEX idx_consent_ledger_retention
    ON consent_ledger (retention_until)
    WHERE revoked_at IS NULL;

-- ----------------------------------------------------------------------------
-- WORM enforcement — consent history must not be mutated in place.
-- Revocation is modeled as UPDATE of revoked_at only; all other columns
-- are immutable post-insert.
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION consent_ledger_worm()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'consent_ledger: DELETE forbidden (WORM)';
    END IF;
    IF TG_OP = 'UPDATE' THEN
        IF NEW.user_id         IS DISTINCT FROM OLD.user_id
        OR NEW.consent_type    IS DISTINCT FROM OLD.consent_type
        OR NEW.purpose         IS DISTINCT FROM OLD.purpose
        OR NEW.granted_at      IS DISTINCT FROM OLD.granted_at
        OR NEW.retention_until IS DISTINCT FROM OLD.retention_until
        OR NEW.version         IS DISTINCT FROM OLD.version
        OR NEW.audit_hash      IS DISTINCT FROM OLD.audit_hash THEN
            RAISE EXCEPTION 'consent_ledger: only revoked_at is mutable (WORM)';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_consent_ledger_worm
BEFORE UPDATE OR DELETE ON consent_ledger
FOR EACH ROW EXECUTE FUNCTION consent_ledger_worm();
