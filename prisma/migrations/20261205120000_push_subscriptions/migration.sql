-- Browser push notifications (2026-12-05): one row per browser a user turned
-- notifications on in. Endpoint and keys come from the browser's push service.
CREATE TABLE "pushSubscription" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSuccessAt" TIMESTAMP(3),
    CONSTRAINT "pushSubscription_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "pushSubscription_endpoint_key" ON "pushSubscription"("endpoint");
CREATE INDEX "pushSubscription_userId_idx" ON "pushSubscription"("userId");
ALTER TABLE "pushSubscription" ADD CONSTRAINT "pushSubscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "pushSubscription" ENABLE ROW LEVEL SECURITY;
