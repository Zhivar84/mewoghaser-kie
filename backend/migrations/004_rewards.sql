CREATE TABLE cat_progress (
  owner_id uuid PRIMARY KEY,
  state jsonb NOT NULL
);
-- Existing records can establish medals but not reliable day totals.
INSERT INTO cat_progress(owner_id,state)
SELECT owner_id,jsonb_build_object('earned',jsonb_agg(DISTINCT task))
FROM (
  SELECT owner_id,CASE WHEN story_id IS NULL THEN 'story' ELSE 'comment' END AS task FROM posts WHERE NOT hidden
  UNION ALL SELECT owner_id,'vote' FROM ballots
  UNION ALL SELECT owner_id,'save' FROM bookmarks
  UNION ALL SELECT owner_id,'like' FROM reactions WHERE reaction='like'
) activity GROUP BY owner_id;
CREATE INDEX IF NOT EXISTS profile_visible_posts ON posts(owner_id) WHERE NOT hidden;
CREATE INDEX IF NOT EXISTS profile_ballots ON ballots(owner_id);
