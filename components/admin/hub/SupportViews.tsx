import { Link } from "@/i18n/navigation";
import prisma from "@/lib/prisma";
import { ticketsWaitingForAdmin } from "@/lib/admin/hub";
import { MarkFlagReviewed } from "./MarkFlagReviewed";
import { QueueSection, shortId, utc } from "./QueueSection";

function waited(since: Date, now = Date.now()) {
  const h = Math.floor((now - since.getTime()) / 3_600_000);
  return h < 1 ? "under 1 h" : h < 48 ? `${h} h` : `${Math.floor(h / 24)} days`;
}

/** Open tickets whose last message is from the customer (no admin answer yet), longest waiting first. */
export async function TicketsWaitingSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const tickets = (await ticketsWaitingForAdmin()).sort((a, b) => a.waitingSince.getTime() - b.waitingSince.getTime());
  return (
    <QueueSection title="Support tickets waiting for a reply" count={tickets.length} hideEmpty={hideEmpty} empty="Every open ticket has an answer.">
      <ul className="space-y-2">
        {tickets.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
            <Link href={`/dashboard/admin/support/${t.id}`} className="min-w-0 flex-1 font-medium hover:underline">
              {t.subject}
            </Link>
            <span className="text-xs text-zinc-400">{t.customer.name ?? t.customer.email}</span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-xs">{t.priority.toLowerCase()}</span>
            <span className="text-xs text-amber-200">waiting {waited(t.waitingSince)}</span>
            <Link href={`/dashboard/admin/support/${t.id}`} className="rounded-md bg-white/10 px-3 py-1 text-xs">
              Reply →
            </Link>
          </li>
        ))}
      </ul>
    </QueueSection>
  );
}

/** Chat messages where contact or payment details were hidden; the original text is shown here only. */
export async function ChatFlagsSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const flags = await prisma.chatModerationFlag.findMany({ where: { reviewedAt: null }, orderBy: { createdAt: "desc" }, take: 100 });
  const senderIds = [...new Set(flags.map((f) => f.senderId).filter((id): id is string => !!id))];
  const senders = await prisma.user.findMany({ where: { id: { in: senderIds } }, select: { id: true, name: true, role: true } });
  const senderBy = new Map(senders.map((s) => [s.id, s]));
  return (
    <QueueSection
      title="Chat messages with contact or payment details"
      count={flags.length}
      hideEmpty={hideEmpty}
      empty="Nothing to review."
      hint='The details were hidden for the other party ("[hidden]"); the original is shown here.'
    >
      <ul className="space-y-3">
        {flags.map((f) => {
          const sender = f.senderId ? senderBy.get(f.senderId) : null;
          return (
            <li key={f.id} className="space-y-2 rounded-lg border border-white/10 bg-white/5 p-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span>{utc(f.createdAt)}</span>
                <span>·</span>
                <span>
                  {sender?.name ?? "Unknown"} ({sender?.role?.toLowerCase() ?? "?"})
                </span>
                <span>·</span>
                <Link href={`/dashboard/${f.orderId}`} className="text-violet-300 hover:underline">
                  Order {shortId(f.orderId)}
                </Link>
                {f.kinds.map((k) => (
                  <span key={k} className="rounded bg-rose-500/15 px-1.5 py-0.5 text-rose-300">
                    {k.toLowerCase()}
                  </span>
                ))}
              </div>
              <p className="whitespace-pre-wrap break-words rounded-md bg-black/30 p-2 text-sm text-zinc-200">{f.original}</p>
              <MarkFlagReviewed flagId={f.id} />
            </li>
          );
        })}
      </ul>
    </QueueSection>
  );
}
