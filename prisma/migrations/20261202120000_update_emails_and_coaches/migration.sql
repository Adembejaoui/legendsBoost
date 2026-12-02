-- Customers can turn off "order update" emails (booster started, progress, completed). 2026-12-02.
ALTER TABLE "customerProfile" ADD COLUMN "orderUpdateEmails" BOOLEAN NOT NULL DEFAULT true;
-- Boosters an admin marks as coach can take coaching orders (2026-12-02).
ALTER TABLE "boosterProfile" ADD COLUMN "isCoach" BOOLEAN NOT NULL DEFAULT false;
