CREATE TABLE moderation_blocks (
 owner_id uuid PRIMARY KEY,
 reason text NOT NULL CHECK (length(reason) BETWEEN 1 AND 160),
 created_at timestamptz(3) NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE moderation_log (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 created_at timestamptz(3) NOT NULL DEFAULT clock_timestamp(),
 action text NOT NULL CHECK (action IN ('block','unblock','hide','restore','dismiss')),
 target uuid NOT NULL
);
CREATE INDEX moderation_latest ON moderation_log(created_at DESC,id DESC);
-- Old hidden rows may be erased tombstones. Only explicitly reversible hides can be restored.
ALTER TABLE posts ADD COLUMN moderated boolean NOT NULL DEFAULT false CHECK (NOT moderated OR hidden);
CREATE INDEX moderation_posts ON posts(created_at DESC,id DESC) WHERE NOT hidden OR moderated;
