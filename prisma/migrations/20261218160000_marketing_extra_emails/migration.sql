-- Marketing emails to extra addresses (2026-12-18): an admin can add email
-- addresses of people without a customer account to a campaign. Those people
-- can unsubscribe too: their address goes in marketingSuppression.
ALTER TABLE "marketingCampaign" ADD COLUMN "extraCount" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "marketingSuppression" (
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "marketingSuppression_pkey" PRIMARY KEY ("email")
);

-- Same rule as every table: only the server (service role / Prisma) reads it.
ALTER TABLE "marketingSuppression" ENABLE ROW LEVEL SECURITY;
DO $$
DECLARE r text;
BEGIN
  FOREACH r IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = r) THEN
      EXECUTE format('REVOKE ALL ON TABLE "marketingSuppression" FROM %I', r);
    END IF;
  END LOOP;
END $$;
