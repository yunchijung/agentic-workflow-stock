#!/usr/bin/env bash
# I-4 §C — initdb hook: enable TimescaleDB extension on first container boot.
# Executed by the official postgres entrypoint because it lives under
# /docker-entrypoint-initdb.d/.
set -euo pipefail

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
  CREATE EXTENSION IF NOT EXISTS timescaledb;
  CREATE EXTENSION IF NOT EXISTS pgcrypto;
EOSQL

echo "[init-timescaledb] extensions installed"
