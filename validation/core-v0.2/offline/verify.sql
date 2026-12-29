-- Core 0.2 §§7–9. Inputs are decoded facts from the semantic model.
-- Check both the original snapshot and any more recent accepted state.
WITH snapshots(s) AS (
  SELECT :state
  UNION ALL SELECT :latest WHERE :latest IS NOT NULL
), records AS (
  SELECT s, s -> 'slots' -> (:g ->> 'slot') AS slot,
         (SELECT value FROM json_each(s, '$.grants') WHERE key = :g ->> 'id') AS rec
  FROM snapshots
), limits AS (
  SELECT max(:g ->> 'nb', :registered, :t) AS start_at,
         min(:g ->> 'exp', :t + :w) AS end_at
), capability AS (
  SELECT start_at, end_at, json_object(
    'ref', :g ->> 'ref', 'rights', :g ->> 'rights', 'grant', :g ->> 'id',
    'oe', :g ->> 'oe', 'ae', :g ->> 'ae', 'device', :g ->> 'device',
    'scope', :g -> 'scope', 'block', :block, 'nb', start_at,
    'exp', end_at, 'refresh', min(end_at, :t + :f)
  ) AS body FROM limits
)
SELECT CASE
  WHEN NOT :verified THEN 'UNVERIFIED_EVIDENCE'
  WHEN :conflict THEN 'CHAIN_CONFLICT'
  WHEN NOT :manifest THEN 'MISSING_MANIFEST'
  WHEN EXISTS (SELECT 1 FROM records WHERE s ->> 'ref' IS NOT :g ->> 'ref'
               OR s ->> 'rights' IS NOT :g ->> 'rights') THEN 'DOMAIN_MISMATCH'
  WHEN EXISTS (SELECT 1 FROM records WHERE s ->> 'status' IS NOT 'ACTIVE')
    THEN 'LICENSE_INACTIVE'
  WHEN EXISTS (SELECT 1 FROM records WHERE s ->> 'owner' IS NOT :g ->> 'owner'
               OR s ->> 'oe' IS NOT :g ->> 'oe' OR s ->> 'ae' IS NOT :g ->> 'ae')
    THEN 'OWNER_OR_EPOCH_MISMATCH'
  WHEN EXISTS (SELECT 1 FROM records WHERE rec ->> 'active' IS NOT 1
               OR rec -> 'body' IS NOT :g OR slot ->> 'generation' IS NOT :g ->> 'gen'
               OR slot ->> 'grant' IS NOT :g ->> 'id') THEN 'GRANT_INACTIVE'
  WHEN :registered NOT BETWEEN (:g ->> 'nb') AND (:g ->> 'exp') - 1
    OR :registered > :t OR (:g ->> 'exp') - (:g ->> 'nb') > (:state ->> '$.policy.G')
    OR json_array_length(:g, '$.scope') = 0
    OR EXISTS (SELECT value FROM json_each(:g, '$.scope') GROUP BY value HAVING count(*) > 1)
    OR EXISTS (SELECT value FROM json_each(:g, '$.scope') EXCEPT
               SELECT value FROM json_each(:state, '$.policy.scope')) THEN 'INVALID_GRANT'
  WHEN :op = 'derive' AND (:now < :t OR :now >= :t + :f) THEN 'STALE_EVIDENCE'
  WHEN :now < start_at THEN 'NOT_YET_VALID'
  WHEN :now >= end_at THEN 'EXPIRED'
  WHEN :supplied IS NOT NULL AND NOT same_json(body, :supplied) THEN 'CAPABILITY_MISMATCH'
  WHEN NOT :device_ok THEN 'DEVICE_PROOF_INVALID'
  ELSE 'ACCEPT' END, body
FROM capability;
