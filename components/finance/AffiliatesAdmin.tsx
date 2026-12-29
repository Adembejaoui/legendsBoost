"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { formatMoney } from "@/lib/money";

const input = "w-full rounded-md border border-white/10 bg-black/30 px-2.5 py-1.5 text-sm text-white outline-none focus:border-white/30";
const small = "rounded-md bg-white/10 px-2.5 py-1 text-xs text-white hover:bg-white/20 disabled:opacity-50";

async function send(url: string, method: "POST" | "PATCH" | "PUT" | "DELETE", body?: unknown) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => ({}))) as { error?: string; affiliate?: { slug: string }; invited?: boolean };
  if (!res.ok) throw new Error(data.error ?? "Could not save.");
  return data;
}

/** One request at a time, with its error; refreshes the page data when it worked. */
function useSend() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function run<T>(job: () => Promise<T>): Promise<T | null> {
    if (busy) return null;
    setBusy(true);
    setError(null);
    try {
      const r = await job();
      router.refresh();
      return r;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save.");
      return null;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}

/** Link name suggested from the applicant's name. */
const suggestSlug = (name: string) =>
  name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 32);

export function AffiliateCreateForm({
  firstPercent,
  repeatPercent,
  application,
}: {
  firstPercent: number;
  repeatPercent: number;
  /** Accepting an application: filled in with it. */
  application?: { id: string; name: string; email: string; channel: string };
}) {
  const { busy, error, run } = useSend();
  const [ok, setOk] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const s = (k: string) => String(f.get(k) ?? "").trim() || undefined;
    const n = (k: string) => (s(k) === undefined ? undefined : Number(s(k)));
    setOk(null);
    const r = await run(() =>
      send(application ? `/api/admin/finance/affiliates/applications/${application.id}` : "/api/admin/finance/affiliates", "POST", {
        name: s("name"),
        email: s("email"),
        slug: s("slug"),
        ...(s("code") ? { code: s("code"), codePercent: n("codePercent") } : {}),
        firstPercent: n("firstPercent"),
        repeatPercent: n("repeatPercent"),
        note: s("note"),
      })
    );
    if (r) {
      setOk(r.invited ? `Added ${r.affiliate?.slug ?? ""}. We emailed them how to sign in.` : `Added ${r.affiliate?.slug ?? ""}, but the invitation email was not sent. Use "Send invite" below.`);
      form.reset();
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-3">
      <label className="text-xs text-zinc-400">
        Name
        <input name="name" defaultValue={application?.name} required minLength={2} maxLength={80} className={`${input} mt-1`} />
      </label>
      <label className="text-xs text-zinc-400">
        Email
        <input name="email" type="email" defaultValue={application?.email} required maxLength={254} className={`${input} mt-1`} />
      </label>
      <label className="text-xs text-zinc-400">
        Link name (?ref=…)
        <input name="slug" defaultValue={application ? suggestSlug(application.name) : undefined} required pattern="[A-Za-z0-9_\-]{3,32}" title="3 to 32 letters, numbers, - or _" placeholder="nova" className={`${input} mt-1`} />
      </label>
      <label className="text-xs text-zinc-400">
        Discount code (optional)
        <input name="code" pattern="[A-Za-z0-9_\-]{3,32}" title="3 to 32 letters, numbers, - or _" placeholder="NOVA10" className={`${input} mt-1 uppercase`} />
      </label>
      <label className="text-xs text-zinc-400">
        Code gives customers (%)
        <input name="codePercent" type="number" min="1" max="50" step="0.5" defaultValue={10} className={`${input} mt-1`} />
      </label>
      <label className="text-xs text-zinc-400">
        Note (internal)
        <input name="note" defaultValue={application?.channel} maxLength={500} className={`${input} mt-1`} />
      </label>
      <label className="text-xs text-zinc-400">
        Commission, first order (%)
        <input name="firstPercent" type="number" min="0" max="50" step="0.5" required defaultValue={firstPercent} className={`${input} mt-1`} />
      </label>
      <label className="text-xs text-zinc-400">
        Commission, later orders (%)
        <input name="repeatPercent" type="number" min="0" max="50" step="0.5" required defaultValue={repeatPercent} className={`${input} mt-1`} />
      </label>
      <div className="flex items-center gap-3 sm:col-span-3">
        <button type="submit" disabled={busy} className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-black disabled:opacity-50">
          {busy ? "Adding…" : application ? "Accept and send invite" : "Add affiliate"}
        </button>
        {error ? <span role="alert" className="text-sm text-rose-400">{error}</span> : null}
        {ok ? <span role="status" className="text-sm text-emerald-400">{ok}</span> : null}
      </div>
    </form>
  );
}

export function AffiliateApplicationActions({
  application,
  firstPercent,
  repeatPercent,
}: {
  application: { id: string; name: string; email: string; channel: string };
  firstPercent: number;
  repeatPercent: number;
}) {
  const { busy, error, run } = useSend();
  const [open, setOpen] = useState(false);
  const [refusing, setRefusing] = useState(false);
  if (open)
    return (
      <div className="space-y-3 border-t border-white/10 pt-3">
        <AffiliateCreateForm application={application} firstPercent={firstPercent} repeatPercent={repeatPercent} />
        <button type="button" onClick={() => setOpen(false)} className={small}>
          Close
        </button>
      </div>
    );
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => setOpen(true)} className="rounded-md bg-emerald-500 px-3 py-1 text-xs font-semibold text-black">
        Accept…
      </button>
      {refusing ? (
        <>
          <button type="button" disabled={busy} onClick={() => void run(() => send(`/api/admin/finance/affiliates/applications/${application.id}`, "DELETE"))} className="rounded-md bg-rose-500 px-3 py-1 text-xs font-semibold text-white disabled:opacity-50">
            {busy ? "Sending…" : "Refuse and email them"}
          </button>
          <button type="button" onClick={() => setRefusing(false)} className={small}>
            Back
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setRefusing(true)} className={small}>
          Refuse
        </button>
      )}
      {error ? <span role="alert" className="text-xs text-rose-400">{error}</span> : null}
    </div>
  );
}

export function AffiliateWarningActions({ id }: { id: string }) {
  const { busy, error, run } = useSend();
  const [refusing, setRefusing] = useState(false);
  const decide = (refuse: boolean) => void run(() => send(`/api/admin/finance/affiliates/warnings/${id}`, "POST", { refuse }));
  return (
    <div className="flex flex-wrap items-center gap-2">
      {refusing ? (
        <>
          <span className="text-xs text-zinc-300">All commission from this customer is taken back, and they will not count again.</span>
          <button type="button" disabled={busy} onClick={() => decide(true)} className="rounded-md bg-rose-500 px-3 py-1 text-xs font-semibold text-white disabled:opacity-50">
            {busy ? "Saving…" : "Yes, cancel commission"}
          </button>
          <button type="button" onClick={() => setRefusing(false)} className={small}>
            Back
          </button>
        </>
      ) : (
        <>
          <button type="button" disabled={busy} onClick={() => decide(false)} className={small}>
            Looks fine
          </button>
          <button type="button" onClick={() => setRefusing(true)} className={small}>
            Cancel commission…
          </button>
        </>
      )}
      {error ? <span role="alert" className="text-xs text-rose-400">{error}</span> : null}
    </div>
  );
}

/** Commission rates, for orders completed from now on. */
export function AffiliateRatesForm({ id, firstPercent, repeatPercent }: { id: string; firstPercent: number; repeatPercent: number }) {
  const { busy, error, run } = useSend();
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className={small}>
        Change rates
      </button>
    );
  return (
    <form
      className="w-52 space-y-2 rounded-md border border-white/10 bg-black/20 p-3"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void run(() => send(`/api/admin/finance/affiliates/${id}`, "PUT", { firstPercent: Number(f.get("firstPercent")), repeatPercent: Number(f.get("repeatPercent")) })).then((r) => {
          if (r) setOpen(false);
        });
      }}
    >
      <label className="block text-xs text-zinc-400">
        First order (%)
        <input name="firstPercent" type="number" min="0" max="50" step="0.5" required defaultValue={firstPercent} className={`${input} mt-1`} />
      </label>
      <label className="block text-xs text-zinc-400">
        Later orders (%)
        <input name="repeatPercent" type="number" min="0" max="50" step="0.5" required defaultValue={repeatPercent} className={`${input} mt-1`} />
      </label>
      <p className="text-xs text-zinc-400">For orders completed from now on. The affiliate is told.</p>
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="rounded-md bg-white px-3 py-1 text-xs font-semibold text-black disabled:opacity-50">
          {busy ? "Saving…" : "Save rates"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={small}>
          Close
        </button>
      </div>
      {error ? <p role="alert" className="text-xs text-rose-400">{error}</p> : null}
    </form>
  );
}

export function AffiliateToggle({ id, active }: { id: string; active: boolean }) {
  const { busy, error, run } = useSend();
  return (
    <>
      <button type="button" disabled={busy} onClick={() => void run(() => send(`/api/admin/finance/affiliates/${id}`, "PATCH", { active: !active }))} className={small}>
        {active ? "Pause" : "Resume"}
      </button>
      {error ? <span role="alert" className="block text-xs text-rose-400">{error}</span> : null}
    </>
  );
}

export function AffiliateInvite({ id }: { id: string }) {
  const { busy, error, run } = useSend();
  const [sent, setSent] = useState(false);
  return (
    <>
      <button type="button" disabled={busy || sent} onClick={() => void run(() => send(`/api/admin/finance/affiliates/${id}/invite`, "POST", {})).then((r) => setSent(r !== null))} className={small}>
        {sent ? "Invite sent" : busy ? "Sending…" : "Send invite"}
      </button>
      {error ? <span role="alert" className="block text-xs text-rose-400">{error}</span> : null}
    </>
  );
}

/** Give a code, or replace the one they have. */
export function AffiliateCodeForm({ id, current }: { id: string; current: string | null }) {
  const { busy, error, run } = useSend();
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className={small}>
        {current ? "Change code" : "Add code"}
      </button>
    );
  return (
    <form
      className="w-56 space-y-2 rounded-md border border-white/10 bg-black/20 p-3"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void run(() => send(`/api/admin/finance/affiliates/${id}/code`, "PUT", { code: f.get("code"), codePercent: Number(f.get("codePercent")) })).then((r) => {
          if (r) setOpen(false);
        });
      }}
    >
      {current ? <p className="text-xs text-zinc-300">{current} stops working right away.</p> : null}
      <input name="code" required pattern="[A-Za-z0-9_\-]{3,32}" title="3 to 32 letters, numbers, - or _" placeholder="NOVA10" aria-label="New code" className={`${input} uppercase`} />
      <label className="block text-xs text-zinc-400">
        Discount for customers (%)
        <input name="codePercent" type="number" min="1" max="50" step="0.5" required defaultValue={10} className={`${input} mt-1`} />
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="rounded-md bg-white px-3 py-1 text-xs font-semibold text-black disabled:opacity-50">
          {busy ? "Saving…" : "Save code"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={small}>
          Close
        </button>
      </div>
      {error ? <p role="alert" className="text-xs text-rose-400">{error}</p> : null}
    </form>
  );
}

const PAID_BY: Record<string, string> = { PAYPAL: "PAYPAL", IBAN: "BANK", CRYPTO: "CRYPTO" };

/** Record money already sent by hand. */
export function AffiliatePayoutForm({ id, name, amount, currency, savedType }: { id: string; name: string; amount: number; currency: string; savedType: string | null }) {
  const { busy, error, run } = useSend();
  const [open, setOpen] = useState(false);
  const money = formatMoney(amount, currency);
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className={small}>
        Pay {money}
      </button>
    );
  return (
    <form
      className="w-64 space-y-2 rounded-md border border-white/10 bg-black/20 p-3"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void run(() => send(`/api/admin/finance/affiliates/${id}/payouts`, "POST", { currency, amount, method: f.get("method"), reference: f.get("reference") })).then((r) => {
          if (r) setOpen(false);
        });
      }}
    >
      <p className="text-xs text-zinc-300">
        Send {money} to {name} first, then record it here.
      </p>
      <select name="method" defaultValue={PAID_BY[savedType ?? ""] ?? "PAYPAL"} aria-label="Payment method" className={input}>
        <option value="PAYPAL">PayPal</option>
        <option value="BANK">Bank transfer</option>
        <option value="CRYPTO">Crypto</option>
        <option value="OTHER">Other</option>
      </select>
      <input name="reference" required minLength={3} maxLength={200} placeholder="Payment reference" aria-label="Payment reference" className={input} />
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className="rounded-md bg-emerald-500 px-3 py-1 text-xs font-semibold text-black disabled:opacity-50">
          {busy ? "Saving…" : "Record as paid"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className={small}>
          Close
        </button>
      </div>
      {error ? <p role="alert" className="text-xs text-rose-400">{error}</p> : null}
    </form>
  );
}

export function AffiliatePayoutVoid({ id }: { id: string }) {
  const { busy, error, run } = useSend();
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className={small}>
        Cancel payout
      </button>
    );
  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void run(() => send(`/api/admin/finance/affiliates/payouts/${id}/void`, "POST", { reason: new FormData(e.currentTarget).get("reason") }));
      }}
    >
      <input name="reason" required minLength={3} maxLength={300} placeholder="Reason (e.g. money came back)" aria-label="Reason" className={`${input} sm:w-56`} />
      <button type="submit" disabled={busy} className="rounded-md bg-rose-500 px-3 py-1 text-xs font-semibold text-white disabled:opacity-50">
        {busy ? "Saving…" : "Give balance back"}
      </button>
      <button type="button" onClick={() => setOpen(false)} className={small}>
        Close
      </button>
      {error ? <span role="alert" className="text-xs text-rose-400">{error}</span> : null}
    </form>
  );
}
