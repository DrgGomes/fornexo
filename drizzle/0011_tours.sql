ALTER TABLE "users" ADD COLUMN "tours_seen" jsonb DEFAULT '[]'::jsonb NOT NULL;
