import { describe, expect, test } from "vitest";
import { NOTIFICATION_MESSAGES, NOTIFICATION_TITLES, storedNotificationType } from "@/lib/notifications/types";

describe("admin new-purchase notification", () => {
  test("stored under an existing database type (no enum migration)", () => {
    expect(storedNotificationType("ORDER_PAID_ADMIN")).toBe("PAYMENT_SUCCEEDED");
  });

  test("title the admin alert listens for, and a message with amount and service", () => {
    expect(NOTIFICATION_TITLES.ORDER_PAID_ADMIN).toBe("New Purchase");
    expect(
      NOTIFICATION_MESSAGES.ORDER_PAID_ADMIN({ orderId: "cmorder1234abcd", amountLabel: "€49.00", service: "league-of-legends / rank-boost" })
    ).toBe("Order #1234ABCD was just paid: €49.00 (league-of-legends / rank-boost).");
  });
});
