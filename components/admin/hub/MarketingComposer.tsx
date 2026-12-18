"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/i18n/navigation";

const input = "w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-white/30";

type Audience = "all" | "ordered" | "no_orders";

/** Admin: write a marketing email, send a test to yourself, then send it to the chosen customers. */
export function MarketingComposer({ audiences, games, configured }: { audiences: Record<Audience, string>; games: { slug: string; name: string }[]; configured: boolean }) {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [buttonLabel, setButtonLabel] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
  const [audience, setAudience] = useState<Audience>("all");
  const [gameSlug, setGameSlug] = useState("");
  // Recipient count for the current audience (null while it loads).
  const countKey = `${audience}:${audience === "ordered" ? gameSlug : ""}`;
  const [counted, setCounted] = useState<{ key: string; count: number | null } | null>(null);
  const count = counted?.key === countKey ? counted.count : null;
  const [busy, setBusy] = useState<"test" | "send" | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let live = true;
    const qs = new URLSearchParams({ audience, ...(audience === "ordered" && gameSlug ? { game: gameSlug } : {}) });
    fetch(`/api/admin/marketing?${qs}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => live && setCounted({ key: countKey, count: typeof d?.count === "number" ? d.count : null }))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [audience, gameSlug, countKey]);

  const campaign = { subject, body, buttonLabel, buttonUrl, audience, gameSlug: audience === "ordered" ? gameSlug : "" };

  async function post(action: "test" | "send") {
    if (action === "send") {
      const n = count ?? "?";
      if (!window.confirm(`Send "${subject}" to ${n} customer${n === 1 ? "" : "s"}? This cannot be undone.`)) return;
    }
    setBusy(action);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, campaign }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Request failed");
      if (action === "test") {
        setMsg(data.sent ? { ok: true, text: `Test sent to ${data.to}.` } : { ok: false, text: "The test was not sent: check RESEND_API_KEY and EMAIL_FROM." });
      } else {
        setMsg({ ok: true, text: `Queued for ${data.recipientCount} customers. Emails go out in the background (about 80 every 5 minutes).` });
        setSubject("");
        setBody("");
        setButtonLabel("");
        setButtonUrl("");
        router.refresh();
      }
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Request failed" });
    } finally {
      setBusy(null);
    }
  }

  const ready = subject.trim().length >= 3 && body.trim().length >= 10;

  return (
    <section className="space-y-4 rounded-xl border border-white/10 bg-white/[0.03] p-5">
      <div>
        <h2 className="text-base font-semibold">New marketing email</h2>
        <p className="text-sm text-zinc-400">
          Sent to customers who did not unsubscribe. Every email gets an unsubscribe link. Write <code className="text-zinc-200">{"{name}"}</code> for the
          customer&apos;s first name.
        </p>
      </div>
      {!configured ? (
        <p role="alert" className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">
          Email is not set up (RESEND_API_KEY / EMAIL_FROM): nothing will actually be sent.
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="text-zinc-300">Audience</span>
          <select value={audience} onChange={(e) => setAudience(e.target.value as Audience)} className={input}>
            {(Object.keys(audiences) as Audience[]).map((a) => (
              <option key={a} value={a}>
                {audiences[a]}
              </option>
            ))}
          </select>
        </label>
        {audience === "ordered" ? (
          <label className="space-y-1 text-sm">
            <span className="text-zinc-300">Game</span>
            <select value={gameSlug} onChange={(e) => setGameSlug(e.target.value)} className={input}>
              <option value="">Any game</option>
              {games.map((g) => (
                <option key={g.slug} value={g.slug}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
      <p className="text-sm text-zinc-400">
        Recipients: <span className="font-semibold text-white">{count === null ? "…" : count}</span>
      </p>

      <label className="block space-y-1 text-sm">
        <span className="text-zinc-300">Subject</span>
        <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={150} className={input} placeholder="20% off your next boost this weekend" />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="text-zinc-300">Message</span>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={10}
          maxLength={10_000}
          className={input}
          placeholder={"Hi {name},\n\nLeave an empty line between paragraphs."}
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-[1fr_2fr]">
        <label className="space-y-1 text-sm">
          <span className="text-zinc-300">Button label (optional)</span>
          <input value={buttonLabel} onChange={(e) => setButtonLabel(e.target.value)} maxLength={40} className={input} placeholder="See the offer" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="text-zinc-300">Button link</span>
          <input value={buttonUrl} onChange={(e) => setButtonUrl(e.target.value)} maxLength={500} className={input} placeholder="/games/league-of-legends or https://…" />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!ready || busy !== null}
          onClick={() => void post("test")}
          className="rounded-md border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/10 disabled:opacity-50"
        >
          {busy === "test" ? "Sending…" : "Send a test to me"}
        </button>
        <button
          type="button"
          disabled={!ready || busy !== null || count === 0}
          onClick={() => void post("send")}
          className="rounded-md bg-violet-500 px-4 py-2 text-sm font-semibold hover:bg-violet-400 disabled:opacity-50"
        >
          {busy === "send" ? "Sending…" : `Send to ${count ?? "…"} customers`}
        </button>
        {msg ? (
          <p role="status" className={`text-sm ${msg.ok ? "text-emerald-300" : "text-rose-400"}`}>
            {msg.text}
          </p>
        ) : null}
      </div>
    </section>
  );
}
