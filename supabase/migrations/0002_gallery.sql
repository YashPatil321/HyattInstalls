-- Gallery: photos the owner uploads from the dashboard, shown on the site.
-- Files live in the public "gallery" storage bucket; rows here hold the order,
-- captions and which service each photo belongs to.

CREATE TABLE IF NOT EXISTS gallery_photos (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  path        text NOT NULL,
  url         text NOT NULL,
  width       integer,
  height      integer,
  caption     text,
  service     text,
  featured    boolean NOT NULL DEFAULT false,
  sort        integer NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS gallery_photos_sort_idx ON gallery_photos (sort, created_at DESC);
ALTER TABLE gallery_photos ENABLE ROW LEVEL SECURITY;

INSERT INTO storage.buckets (id, name, public)
VALUES ('gallery', 'gallery', true)
ON CONFLICT (id) DO NOTHING;
