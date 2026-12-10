import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, test, vi } from "vitest";

const m = vi.hoisted(() => ({
  userFindFirst: vi.fn(),
  ticketFindFirst: vi.fn(),
  ticketCreate: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  default: {
    user: { findFirst: m.userFindFirst },
    supportTicket: { findFirst: m.ticketFindFirst, create: m.ticketCreate },
  },
}));

import { saveTawkTranscript, tawkVisitorHash, toTawkAttributes, transcriptLine, verifyTawkSignature } from "@/lib/support/tawk";
import { parseTawkWidgets } from "@/components/support/TawkChat";

describe("tawk.to helpers", () => {
  test("secure-mode hash is HMAC-SHA256 of the email, hex", () => {
    const expected = createHmac("sha256", "key").update("a@b.com").digest("hex");
    expect(tawkVisitorHash("a@b.com", "key")).toBe(expected);
  });

  test("webhook signature: valid, tampered, missing", () => {
    const body = JSON.stringify({ event: "chat:end" });
    const sig = createHmac("sha1", "secret").update(body).digest("hex");
    expect(verifyTawkSignature(body, sig, "secret")).toBe(true);
    expect(verifyTawkSignature(body + " ", sig, "secret")).toBe(false);
    expect(verifyTawkSignature(body, null, "secret")).toBe(false);
    expect(verifyTawkSignature(body, "short", "secret")).toBe(false);
  });

  test("attributes: tawk.to key format, 255-char values, empty values dropped", () => {
    expect(toTawkAttributes({ "User Id": "x", role: "customer", empty: "", none: null, long: "a".repeat(300), orders: 0 })).toEqual({
      "user-id": "x",
      role: "customer",
      long: "a".repeat(255),
      orders: "0",
    });
  });

  test("per-language widgets", () => {
    expect(parseTawkWidgets("fr=abc/1x, ar = def/2y,bad,de=x")).toEqual({
      fr: { propertyId: "abc", widgetId: "1x" },
      ar: { propertyId: "def", widgetId: "2y" },
    });
    expect(parseTawkWidgets(undefined)).toEqual({});
  });

  test("transcript lines: system dropped, attachments kept", () => {
    expect(transcriptLine({ sender: { t: "s" }, msg: "joined" })).toBeNull();
    expect(
      transcriptLine({
        sender: { t: "v" },
        msg: "hi",
        time: "2026-12-10T10:00:00.000Z",
        attchs: [{ type: "file", content: { file: { url: "https://tawk.link/f", name: "shot.png" } } }],
      })
    ).toEqual({ fromAgent: false, content: "hi\nshot.png: https://tawk.link/f", time: new Date("2026-12-10T10:00:00.000Z") });
  });
});

describe("saveTawkTranscript", () => {
  const event = {
    event: "chat:transcript_created" as const,
    time: "2026-12-10T10:05:00.000Z",
    chat: {
      id: "chat_1234567890abcdef",
      visitor: { name: "Sam", email: "Sam@Example.com" },
      messages: [
        { sender: { t: "s" }, msg: "Chat started" },
        { sender: { t: "v" }, msg: "Where is my order?" },
        { sender: { t: "a", n: "Ada", id: "1" }, msg: "Checking now" },
      ],
    },
  };

  beforeEach(() => vi.clearAllMocks());

  test("known customer: closed ticket with both sides", async () => {
    m.userFindFirst.mockResolvedValue({ id: "u1" });
    m.ticketFindFirst.mockResolvedValue(null);
    await expect(saveTawkTranscript(event)).resolves.toBe("saved");
    const data = m.ticketCreate.mock.calls[0][0].data;
    expect(data).toMatchObject({ customerId: "u1", status: "CLOSED", subject: "Live chat #567890abcdef", description: "Where is my order?" });
    expect(data.messages.create).toEqual([
      { senderId: "u1", isAdminReply: false, content: "Where is my order?" },
      { senderId: null, isAdminReply: true, content: "Checking now" },
    ]);
  });

  test("unknown visitor or repeat delivery: nothing saved", async () => {
    m.userFindFirst.mockResolvedValue(null);
    await expect(saveTawkTranscript(event)).resolves.toBe("no-user");
    m.userFindFirst.mockResolvedValue({ id: "u1" });
    m.ticketFindFirst.mockResolvedValue({ id: "t1" });
    await expect(saveTawkTranscript(event)).resolves.toBe("duplicate");
    expect(m.ticketCreate).not.toHaveBeenCalled();
  });
});
