CREATE TABLE profiles (
  owner_id uuid PRIMARY KEY,
  nickname text CHECK (length(nickname) BETWEEN 1 AND 20),
  coat smallint NOT NULL CHECK (coat BETWEEN 0 AND 5),
  extras text[] NOT NULL CHECK (
    extras <@ ARRAY['پاپیون','عینک','تاج','کلاه'] AND NOT extras @> ARRAY['تاج','کلاه']
  ),
  avatar boolean NOT NULL
);

-- A single target key for reactions and moderation. A story has no story_id.
CREATE TABLE posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  profile_id uuid REFERENCES profiles(owner_id) CHECK (profile_id = owner_id),
  created_at timestamptz(3) NOT NULL DEFAULT clock_timestamp(),
  hidden boolean NOT NULL DEFAULT false,
  body text NOT NULL CHECK (length(body) BETWEEN 1 AND 5000),
  title text CHECK (length(title) BETWEEN 1 AND 100),
  category text CHECK (category IN ('رابطه فعلی','شکست عشقی','کراش','دوراهی رابطه')),
  tags text[] NOT NULL DEFAULT '{}' CHECK (cardinality(tags) <= 10),
  story_id uuid REFERENCES posts(id),
  parent_id uuid,
  UNIQUE (id, story_id),
  FOREIGN KEY (parent_id, story_id) REFERENCES posts(id, story_id),
  CHECK (
    (story_id IS NULL AND parent_id IS NULL AND title IS NOT NULL AND category IS NOT NULL)
    OR (story_id IS NOT NULL AND title IS NULL AND category IS NULL AND length(body) <= 600)
  ),
  likes int NOT NULL DEFAULT 0 CHECK (likes >= 0),
  dislikes int NOT NULL DEFAULT 0 CHECK (dislikes >= 0),
  -- All visible comments (including replies) for stories, direct replies for roots.
  child_count int NOT NULL DEFAULT 0 CHECK (child_count >= 0),
  votes int NOT NULL DEFAULT 0 CHECK (votes >= 0),
  counts jsonb NOT NULL DEFAULT '{"GIRL":0,"BOY":0,"BOTH":0,"NOT_ENOUGH_INFO":0,"NO_OPINION":0}'
);

CREATE INDEX latest ON posts (created_at DESC, id DESC) WHERE story_id IS NULL AND NOT hidden;
CREATE INDEX trending ON posts (votes DESC, created_at DESC, id DESC) WHERE story_id IS NULL AND NOT hidden;
CREATE INDEX category_latest ON posts (category, created_at DESC, id DESC) WHERE story_id IS NULL AND NOT hidden;
CREATE INDEX category_trending ON posts (category, votes DESC, created_at DESC, id DESC) WHERE story_id IS NULL AND NOT hidden;
CREATE INDEX discussion ON posts (story_id, parent_id, created_at, id) WHERE NOT hidden;
CREATE INDEX popular ON posts (story_id, (likes-dislikes) DESC, created_at DESC, id DESC) WHERE parent_id IS NULL AND NOT hidden;
CREATE INDEX discussed ON posts (story_id, child_count DESC, created_at DESC, id DESC) WHERE parent_id IS NULL AND NOT hidden;
CREATE INDEX replies ON posts (parent_id, created_at, id) WHERE parent_id IS NOT NULL AND NOT hidden;

CREATE TABLE ballots (
  post_id uuid REFERENCES posts(id),
  owner_id uuid,
  choice text NOT NULL CHECK (choice IN ('GIRL','BOY','BOTH','NOT_ENOUGH_INFO','NO_OPINION')),
  PRIMARY KEY (post_id, owner_id)
);
CREATE TABLE reactions (
  post_id uuid REFERENCES posts(id),
  owner_id uuid,
  reaction text NOT NULL CHECK (reaction IN ('like','dislike')),
  PRIMARY KEY (post_id, owner_id)
);
CREATE TABLE bookmarks (
  owner_id uuid,
  post_id uuid REFERENCES posts(id),
  PRIMARY KEY (owner_id, post_id)
);
CREATE TABLE reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL,
  post_id uuid NOT NULL REFERENCES posts(id),
  reason text NOT NULL CHECK (reason IN ('privacy','harassment','spam','other')),
  created_at timestamptz(3) NOT NULL DEFAULT clock_timestamp(),
  decision text CHECK (decision IN ('hide','dismiss')),
  decided_at timestamptz(3),
  UNIQUE (post_id, reporter_id)
);
CREATE INDEX report_queue ON reports (created_at, id) WHERE decision IS NULL;
CREATE TABLE rate_limits (
  bucket text PRIMARY KEY,
  expires_at timestamptz NOT NULL,
  hits int NOT NULL
);
CREATE INDEX expired_limits ON rate_limits (expires_at);
