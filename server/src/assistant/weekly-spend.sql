-- Internal owner report. Usage-derived charges are estimates until reconciled to provider invoices.
-- Bind the UTC week's inclusive start and exclusive end. Never return user hashes.
SELECT substr(created_at,1,10) AS day,COUNT(*) AS attempted_messages,
 SUM(COALESCE(charged_micro_usd,0)) AS usage_charge_micro_usd,
 SUM(CASE WHEN settled_at IS NULL THEN reserved_micro_usd ELSE 0 END) AS unresolved_reserved_micro_usd,
 SUM(CASE WHEN settled_at IS NULL THEN 1 ELSE 0 END) AS unresolved_requests,
 SUM(COALESCE(input_tokens,0)) AS input_tokens,SUM(COALESCE(output_tokens,0)) AS output_tokens
FROM ai_budget_requests WHERE created_at>=? AND created_at<? GROUP BY day ORDER BY day;
