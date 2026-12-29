-- Affiliates (2026-12-29).
--
-- An affiliate brings customers with a link (?ref=slug) or a discount code
-- and earns a share of what those customers pay, once the order is
-- completed. Paid from the platform fee: it never lowers the booster share.
-- Like cashback, the history is append-only and the balance is the sum of
-- the entries, never a stored number.
--
-- Apply this BEFORE the code that uses it goes live: order creation,
-- completion and refunds read these tables.

ALTER TYPE "UserRole" ADD VALUE 'AFFILIATE';
CREATE TYPE "AffiliateStatus" AS ENUM ('ACTIVE', 'PAUSED');
CREATE TYPE "AffiliateReferralSource" AS ENUM ('LINK', 'CODE');
CREATE TYPE "AffiliateWarningKind" AS ENUM ('SAME_CARD', 'SAME_GAME_ACCOUNT', 'SAME_INBOX');
CREATE TYPE "AffiliateWarningStatus" AS ENUM ('OPEN', 'OK', 'REJECTED');
CREATE TYPE "AffiliateApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "AffiliateEntryKind" AS ENUM ('EARN', 'REVERSE', 'PAYOUT', 'PAYOUT_VOID');

ALTER TYPE "LedgerAccount" ADD VALUE 'AFFILIATE_PAYABLE';
ALTER TYPE "LedgerAccount" ADD VALUE 'AFFILIATE_PAYOUTS';
ALTER TYPE "FinancialTransactionType" ADD VALUE 'AFFILIATE_COMMISSION';
ALTER TYPE "FinancialTransactionType" ADD VALUE 'AFFILIATE_COMMISSION_REVERSED';
ALTER TYPE "FinancialTransactionType" ADD VALUE 'AFFILIATE_PAYOUT';
ALTER TYPE "FinancialTransactionType" ADD VALUE 'AFFILIATE_PAYOUT_VOIDED';

CREATE TABLE "affiliate" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" "AffiliateStatus" NOT NULL DEFAULT 'ACTIVE',
    "couponId" TEXT,
    "firstRateBps" INTEGER NOT NULL,
    "repeatRateBps" INTEGER NOT NULL,
    "note" TEXT,
    "rulesVersion" TEXT,
    "rulesAcceptedAt" TIMESTAMP(3),
    "commissionEmails" BOOLEAN NOT NULL DEFAULT true,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "affiliate_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "affiliate_slug_check" CHECK ("slug" ~ '^[a-z0-9_-]{3,32}$'),
    CONSTRAINT "affiliate_rates_check" CHECK ("firstRateBps" BETWEEN 0 AND 5000 AND "repeatRateBps" BETWEEN 0 AND 5000)
);
CREATE UNIQUE INDEX "affiliate_userId_key" ON "affiliate"("userId");
CREATE UNIQUE INDEX "affiliate_slug_key" ON "affiliate"("slug");
CREATE UNIQUE INDEX "affiliate_couponId_key" ON "affiliate"("couponId");

-- Link visits per day. No visitor data.
CREATE TABLE "affiliateClickDay" (
    "affiliateId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "clicks" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "affiliateClickDay_pkey" PRIMARY KEY ("affiliateId", "day")
);

-- Who sent the customer who placed this order (one per order).
CREATE TABLE "affiliateReferral" (
    "orderId" TEXT NOT NULL,
    "affiliateId" TEXT NOT NULL,
    "source" "AffiliateReferralSource" NOT NULL,
    "voidedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "affiliateReferral_pkey" PRIMARY KEY ("orderId")
);
CREATE INDEX "affiliateReferral_affiliateId_createdAt_idx" ON "affiliateReferral"("affiliateId", "createdAt");

CREATE TABLE "affiliatePayout" (
    "id" TEXT NOT NULL,
    "affiliateId" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "externalReference" TEXT NOT NULL,
    "methodHint" TEXT,
    "paidById" TEXT NOT NULL,
    "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "voidedAt" TIMESTAMP(3),
    "voidedById" TEXT,
    "voidReason" TEXT,

    CONSTRAINT "affiliatePayout_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "affiliatePayout_amount_check" CHECK ("amount" > 0),
    CONSTRAINT "affiliatePayout_currency_check" CHECK ("currency" ~ '^[A-Z]{3}$')
);
CREATE UNIQUE INDEX "affiliatePayout_method_externalReference_key" ON "affiliatePayout"("method", "externalReference");
CREATE INDEX "affiliatePayout_affiliateId_paidAt_idx" ON "affiliatePayout"("affiliateId", "paidAt");

CREATE TABLE "affiliateEntry" (
    "id" TEXT NOT NULL,
    "affiliateId" TEXT NOT NULL,
    "currency" TEXT NOT NULL,
    "kind" "AffiliateEntryKind" NOT NULL,
    "amount" INTEGER NOT NULL,
    "orderId" TEXT,
    "payoutId" TEXT,
    "refundId" TEXT,
    "rateBps" INTEGER,
    "baseAmount" INTEGER,
    "availableAt" TIMESTAMP(3),
    "idempotencyKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "affiliateEntry_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "affiliateEntry_currency_check" CHECK ("currency" ~ '^[A-Z]{3}$'),
    CONSTRAINT "affiliateEntry_amount_bounds" CHECK ("amount" <> 0 AND "amount" BETWEEN -1000000000 AND 1000000000),
    CONSTRAINT "affiliateEntry_shape_check" CHECK (
      ("kind" = 'EARN' AND "amount" > 0 AND "orderId" IS NOT NULL AND "rateBps" IS NOT NULL AND "baseAmount" > 0 AND "availableAt" IS NOT NULL)
      OR ("kind" = 'REVERSE' AND "amount" < 0 AND "orderId" IS NOT NULL)
      OR ("kind" = 'PAYOUT' AND "amount" < 0 AND "payoutId" IS NOT NULL)
      OR ("kind" = 'PAYOUT_VOID' AND "amount" > 0 AND "payoutId" IS NOT NULL)
    )
);
CREATE UNIQUE INDEX "affiliateEntry_idempotencyKey_key" ON "affiliateEntry"("idempotencyKey");
CREATE INDEX "affiliateEntry_affiliateId_currency_createdAt_idx" ON "affiliateEntry"("affiliateId", "currency", "createdAt");
CREATE INDEX "affiliateEntry_orderId_idx" ON "affiliateEntry"("orderId");

-- Signs that an affiliate buys through a second account; an admin decides.
CREATE TABLE "affiliateWarning" (
    "id" TEXT NOT NULL,
    "affiliateId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "matchOrderId" TEXT NOT NULL,
    "kind" "AffiliateWarningKind" NOT NULL,
    "status" "AffiliateWarningStatus" NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decidedAt" TIMESTAMP(3),
    "decidedById" TEXT,

    CONSTRAINT "affiliateWarning_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "affiliateWarning_affiliateId_customerId_kind_key" ON "affiliateWarning"("affiliateId", "customerId", "kind");
CREATE INDEX "affiliateWarning_status_createdAt_idx" ON "affiliateWarning"("status", "createdAt");
ALTER TABLE "affiliateWarning" ADD CONSTRAINT "affiliateWarning_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "affiliate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "affiliateWarning" ADD CONSTRAINT "affiliateWarning_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Stripe's anonymous code for the card (never the card number).
ALTER TABLE "payment" ADD COLUMN "cardFingerprint" TEXT;
CREATE INDEX "payment_cardFingerprint_idx" ON "payment"("cardFingerprint");

-- "Become an affiliate" form.
CREATE TABLE "affiliateApplication" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" "AffiliateApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "affiliateId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "decidedAt" TIMESTAMP(3),
    "decidedById" TEXT,

    CONSTRAINT "affiliateApplication_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "affiliateApplication_status_createdAt_idx" ON "affiliateApplication"("status", "createdAt");
-- One open application per email.
CREATE UNIQUE INDEX "affiliateApplication_pending_email_key" ON "affiliateApplication"("email") WHERE "status" = 'PENDING';
ALTER TABLE "affiliateApplication" ADD CONSTRAINT "affiliateApplication_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "affiliate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "affiliate" ADD CONSTRAINT "affiliate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "affiliate" ADD CONSTRAINT "affiliate_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "coupon"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "affiliateClickDay" ADD CONSTRAINT "affiliateClickDay_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "affiliate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "affiliateReferral" ADD CONSTRAINT "affiliateReferral_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "affiliateReferral" ADD CONSTRAINT "affiliateReferral_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "affiliate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "affiliatePayout" ADD CONSTRAINT "affiliatePayout_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "affiliate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "affiliateEntry" ADD CONSTRAINT "affiliateEntry_affiliateId_fkey" FOREIGN KEY ("affiliateId") REFERENCES "affiliate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "affiliateEntry" ADD CONSTRAINT "affiliateEntry_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "affiliateEntry" ADD CONSTRAINT "affiliateEntry_payoutId_fkey" FOREIGN KEY ("payoutId") REFERENCES "affiliatePayout"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Append-only, like the ledger: no update, delete or truncate, ever.
CREATE TRIGGER "affiliateEntry_append_only"
  BEFORE UPDATE OR DELETE ON "affiliateEntry"
  FOR EACH ROW EXECUTE FUNCTION "legendsboost_reject_mutation"();
CREATE TRIGGER "affiliateEntry_no_truncate"
  BEFORE TRUNCATE ON "affiliateEntry"
  FOR EACH STATEMENT EXECUTE FUNCTION "legendsboost_reject_mutation"();

-- Server-only tables (no Supabase anon/authenticated access).
ALTER TABLE "affiliate" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "affiliateClickDay" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "affiliateReferral" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "affiliatePayout" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "affiliateEntry" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "affiliateWarning" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "affiliateApplication" ENABLE ROW LEVEL SECURITY;
