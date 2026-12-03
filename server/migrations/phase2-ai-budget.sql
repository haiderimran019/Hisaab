-- LOCAL DRAFT: not applied remotely. Provider spend metadata only; no prompt/ledger data.
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS ai_budget_months (
 month TEXT PRIMARY KEY CHECK(length(month)=7),
 limit_micro_usd INTEGER NOT NULL CHECK(limit_micro_usd BETWEEN 1 AND 40000000),
 user_limit INTEGER NOT NULL CHECK(user_limit BETWEEN 1 AND 30)
);
CREATE TABLE IF NOT EXISTS ai_budget_requests (
 id TEXT PRIMARY KEY,
 month TEXT NOT NULL REFERENCES ai_budget_months(month),
 subject_hash TEXT NOT NULL CHECK(length(subject_hash)=64),
 reserved_micro_usd INTEGER NOT NULL CHECK(reserved_micro_usd>0),
 charged_micro_usd INTEGER CHECK(charged_micro_usd>=0 AND charged_micro_usd<=reserved_micro_usd),
 input_tokens INTEGER CHECK(input_tokens>=0),output_tokens INTEGER CHECK(output_tokens>=0),
 created_at TEXT NOT NULL,settled_at TEXT
);
CREATE INDEX IF NOT EXISTS ai_budget_user_month ON ai_budget_requests(month,subject_hash);
CREATE TRIGGER IF NOT EXISTS ai_budget_reservation_guard BEFORE INSERT ON ai_budget_requests BEGIN
 SELECT CASE WHEN (SELECT COUNT(*) FROM ai_budget_requests WHERE month=NEW.month AND subject_hash=NEW.subject_hash)>=(SELECT user_limit FROM ai_budget_months WHERE month=NEW.month) THEN RAISE(ABORT,'AI_USER_LIMIT') END;
 SELECT CASE WHEN COALESCE((SELECT SUM(COALESCE(charged_micro_usd,reserved_micro_usd)) FROM ai_budget_requests WHERE month=NEW.month),0)+NEW.reserved_micro_usd>(SELECT limit_micro_usd FROM ai_budget_months WHERE month=NEW.month) THEN RAISE(ABORT,'AI_MONTH_LIMIT') END;
END;
-- No automatic refund on provider errors: an uncertain request may have been billed.
-- Rollback only on an unused local fixture: DROP TRIGGER ai_budget_reservation_guard;
-- DROP TABLE ai_budget_requests; DROP TABLE ai_budget_months;
