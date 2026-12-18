-- Existing signed cookies start at generation 0. No row is required for read-only visitors.
CREATE TABLE account_state (
  owner_id uuid PRIMARY KEY,
  generation int NOT NULL DEFAULT 0,
  recovery_digest text UNIQUE,
  recover_until timestamptz,
  erased_at timestamptz,
  CHECK ((recovery_digest IS NULL) = (recover_until IS NULL))
);
CREATE INDEX recovery_expiry ON account_state (recover_until) WHERE recover_until IS NOT NULL;
CREATE INDEX erased_expiry ON account_state (erased_at) WHERE erased_at IS NOT NULL;

CREATE TABLE submissions (
  owner_id uuid,
  request_key uuid,
  fingerprint text NOT NULL,
  post_id uuid NOT NULL REFERENCES posts(id),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '24 hours',
  PRIMARY KEY (owner_id,request_key)
);
CREATE INDEX submission_expiry ON submissions (expires_at);

CREATE INDEX authored ON posts (owner_id, created_at DESC, id DESC);
CREATE INDEX owner_votes ON ballots (owner_id,post_id);
CREATE INDEX owner_reactions ON reactions (owner_id,post_id);
CREATE INDEX owner_reports ON reports (reporter_id);
CREATE INDEX thread_members ON posts (story_id,parent_id) WHERE story_id IS NOT NULL;

-- Erased stories carry no real category. Preserve the phase-one shape constraint.
ALTER TABLE posts DROP CONSTRAINT posts_category_check,
  ADD CONSTRAINT posts_category_check CHECK (
    category IN ('رابطه فعلی','شکست عشقی','کراش','دوراهی رابطه')
    OR (hidden AND category='[حذف شده]' AND body='[حذف شده]' AND profile_id IS NULL)
  );
