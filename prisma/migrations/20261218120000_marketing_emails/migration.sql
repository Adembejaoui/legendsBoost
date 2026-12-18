-- Marketing emails (2026-12-18): customers can unsubscribe from news and
-- offers; admins send campaigns to many customers.
ALTER TABLE "customerProfile" ADD COLUMN "marketingEmails" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "marketingCampaign" (
    "id" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "buttonLabel" TEXT,
    "buttonUrl" TEXT,
    "audience" TEXT NOT NULL,
    "recipientCount" INTEGER NOT NULL,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "marketingCampaign_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "marketingCampaign_createdAt_idx" ON "marketingCampaign"("createdAt");

-- Same rule as every table: only the server (service role / Prisma) reads it.
ALTER TABLE "marketingCampaign" ENABLE ROW LEVEL SECURITY;
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON TABLE "marketingCampaign" FROM %I', r);
    END IF;
  END LOOP;
END $$;
