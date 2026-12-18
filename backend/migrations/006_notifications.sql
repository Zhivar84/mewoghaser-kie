CREATE TABLE notifications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 recipient uuid NOT NULL,
 actor uuid NOT NULL CHECK (recipient <> actor),
 kind text NOT NULL CHECK (kind IN ('comment','reply','like')),
 post_id uuid NOT NULL REFERENCES posts(id),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 seen boolean NOT NULL DEFAULT false,
 UNIQUE(actor,post_id,kind)
);
CREATE INDEX inbox ON notifications(recipient,created_at DESC,id DESC);
CREATE INDEX inbox_expiry ON notifications(created_at);
