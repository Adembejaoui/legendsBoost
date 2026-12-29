import { Link } from "@/i18n/navigation";
import prisma from "@/lib/prisma";
import { boosterDirectory, listUsers } from "@/lib/admin/directory";
import { BOOSTER_STATUS_LABEL, type BoosterStatus } from "@/lib/boosters/status";
import { formatMoney } from "@/lib/money";
import { getGame } from "@/lib/catalog/games";
import { adminHref } from "@/lib/admin/hub";
import { DeletionDecision } from "@/components/admin/Phase9Controls";
import { FineDecision } from "@/components/discipline/DisciplineControls";
import { ApplicationDecision } from "./ApplicationDecision";
import { QueueSection, shortId } from "./QueueSection";

const th = "px-2 py-1.5 text-start text-xs font-medium text-zinc-400";
const td = "px-2 py-1.5 align-top";
const STATUSES = ["APPROVED", "TRIAL", "ON_BREAK", "PENDING", "UNDER_REVIEW", "NEEDS_INFO", "SUSPENDED", "REJECTED", "TERMINATED"];

type AppData = { personal?: { fullName?: string; country?: string }; games?: { gameSlug: string; region?: string; proofUrl?: string }[]; submittedAt?: string };

/** New applications (pending or under review), with inline approve / reject; the profile has every detail. */
export async function ApplicationsQueue({ hideEmpty }: { hideEmpty?: boolean }) {
  const profiles = await prisma.boosterProfile.findMany({
    where: { verificationStatus: { in: ["PENDING", "UNDER_REVIEW"] } },
    orderBy: { createdAt: "asc" },
    take: 100,
    select: { userId: true, verificationStatus: true, applicationData: true, createdAt: true, user: { select: { name: true, email: true } } },
  });
  return (
    <QueueSection
      title="Booster applications"
      count={profiles.length}
      hideEmpty={hideEmpty}
      empty="No new applications."
      hint="Approve starts a trial. Open the profile to see proof links, rank limits and every other status (needs info, active without trial…)."
    >
      {profiles.map((p) => {
        const app = (p.applicationData ?? {}) as AppData;
        return (
          <div key={p.userId} className="flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
            <div className="min-w-0 flex-1">
              <Link href={`/dashboard/admin/boosters/${p.userId}`} className="font-semibold text-violet-300 hover:underline">
                {app.personal?.fullName ?? p.user.name ?? p.user.email}
              </Link>
              <p className="text-xs text-zinc-400">
                {(app.games ?? []).map((g) => getGame(g.gameSlug)?.name ?? g.gameSlug).join(", ") || "no games"} · {app.personal?.country ?? "—"} ·{" "}
                {BOOSTER_STATUS_LABEL[p.verificationStatus as BoosterStatus] ?? p.verificationStatus} · applied {p.createdAt.toISOString().slice(0, 10)}
              </p>
            </div>
            <Link href={`/dashboard/admin/boosters/${p.userId}`} className="rounded-md border border-white/10 px-3 py-1.5 text-sm hover:bg-white/5">
              Open profile
            </Link>
            <ApplicationDecision userId={p.userId} />
          </div>
        );
      })}
    </QueueSection>
  );
}

/** Every booster with status, work, rating and discipline at a glance. */
export async function BoosterDirectoryView({ status }: { status?: string }) {
  const s = status && STATUSES.includes(status) ? status : undefined;
  const boosters = await boosterDirectory({ status: s });
  const chip = (active: boolean) => `rounded-full px-3 py-1 ${active ? "bg-white/15" : "bg-white/5 text-zinc-400"}`;
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href={adminHref("boosters", { view: "directory" })} className={chip(!s)}>
          All
        </Link>
        {STATUSES.map((x) => (
          <Link key={x} href={adminHref("boosters", { view: "directory", status: x })} className={chip(s === x)}>
            {BOOSTER_STATUS_LABEL[x as BoosterStatus] ?? x}
          </Link>
        ))}
      </div>
      {boosters.length === 0 ? (
        <p className="text-sm text-zinc-500">No boosters.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className={th}>Booster</th>
                <th className={th}>Status</th>
                <th className={th}>Identity</th>
                <th className={th}>Games</th>
                <th className={th}>Active</th>
                <th className={th}>Completed</th>
                <th className={th}>Rating</th>
                <th className={th}>Strikes 30d</th>
                <th className={th}>Fines due</th>
              </tr>
            </thead>
            <tbody>
              {boosters.map((b) => (
                <tr key={b.id} className="border-t border-white/5">
                  <td className={td}>
                    <Link href={`/dashboard/admin/boosters/${b.id}`} className="text-violet-300 hover:underline">
                      {b.name ?? b.email}
                    </Link>
                    {b.displayName ? <div className="text-xs text-zinc-500">public: {b.displayName}</div> : null}
                  </td>
                  <td className={td}>
                    {BOOSTER_STATUS_LABEL[b.status as BoosterStatus] ?? b.status}
                    {b.status === "TRIAL" ? <span className="text-xs text-zinc-500"> · {b.trialOrdersRemaining ?? 0} left</span> : null}
                  </td>
                  <td className={td}>{b.kycStatus.replace("_", " ").toLowerCase()}</td>
                  <td className={td}>{b.games}</td>
                  <td className={td}>
                    {b.active}
                    {b.limit ? <span className="text-xs text-zinc-500"> / {b.limit}</span> : null}
                  </td>
                  <td className={td}>{b.completed}</td>
                  <td className={td}>{b.rating !== null ? `★ ${b.rating.toFixed(1)} (${b.reviews})` : "—"}</td>
                  <td className={`${td} ${b.strikes30d >= 3 ? "text-rose-300" : ""}`}>{b.strikes30d}</td>
                  <td className={td}>{b.finesDue > 0 ? formatMoney(b.finesDue, "EUR") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

type Fine = Awaited<ReturnType<typeof prisma.boosterFine.findMany>>[number];

async function fineNames(fines: Fine[]) {
  const ids = [...new Set(fines.map((f) => f.boosterId))];
  return new Map((await prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } })).map((u) => [u.id, u.name]));
}

function FineRow({ f, appealed, name }: { f: Fine; appealed: boolean; name: string | null | undefined }) {
  return (
    <li className="space-y-2 rounded-lg border border-white/10 bg-white/5 p-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">{formatMoney(f.amount, f.currency)}</span>
        <span className="text-zinc-400">{f.code}</span>
        <Link href={`/dashboard/admin/boosters/${f.boosterId}`} className="text-violet-300 hover:underline">
          {name ?? "Booster"}
        </Link>
        <Link href={`/dashboard/${f.orderId}`} className="text-xs text-zinc-400 hover:underline">
          Order {shortId(f.orderId)}
        </Link>
        <span className="rounded bg-white/10 px-1.5 py-0.5 text-xs">{f.status.toLowerCase()}</span>
      </div>
      <p className="text-zinc-300">{f.note}</p>
      {f.appealText ? <p className="rounded bg-black/30 p-2 text-zinc-200">Appeal: {f.appealText}</p> : null}
      {f.decisionNote ? <p className="text-xs text-zinc-400">Decision: {f.decisionNote}</p> : null}
      <FineDecision fineId={f.id} appealed={appealed} reversible={!appealed && f.status !== "REVERSED"} />
    </li>
  );
}

/** Fine appeals to decide (oldest first). Accepting refunds the fine and removes its strike. */
export async function FineAppealsSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const appeals = await prisma.boosterFine.findMany({ where: { status: "APPEALED" }, orderBy: { appealedAt: "asc" }, take: 100 });
  const names = await fineNames(appeals);
  return (
    <QueueSection title="Fine appeals" count={appeals.length} hideEmpty={hideEmpty} empty="No open appeals." hint="Accepting an appeal refunds the fine and removes its strike.">
      <ul className="space-y-3">
        {appeals.map((f) => (
          <FineRow key={f.id} f={f} appealed name={names.get(f.boosterId)} />
        ))}
      </ul>
    </QueueSection>
  );
}

/** The latest fines (not appealed). Fines are issued from a booster's profile. */
export async function RecentFinesSection() {
  const recent = await prisma.boosterFine.findMany({ where: { status: { not: "APPEALED" } }, orderBy: { createdAt: "desc" }, take: 30 });
  const names = await fineNames(recent);
  return (
    <QueueSection title="Latest fines" count={recent.length} empty="No fines yet." hint="Issue a fine from the booster's profile.">
      <ul className="space-y-3">
        {recent.map((f) => (
          <FineRow key={f.id} f={f} appealed={false} name={names.get(f.boosterId)} />
        ))}
      </ul>
    </QueueSection>
  );
}

/** Account deletion requests. */
export async function DeletionRequestsSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const requests = await prisma.accountDeletionRequest.findMany({ where: { status: "REQUESTED" }, orderBy: { requestedAt: "asc" }, take: 50 });
  const requesters = new Map(
    (await prisma.user.findMany({ where: { id: { in: requests.map((r) => r.userId) } }, select: { id: true, name: true, email: true, role: true } })).map((u) => [u.id, u])
  );
  return (
    <QueueSection
      title="Account deletion requests"
      count={requests.length}
      hideEmpty={hideEmpty}
      hint="Deleting anonymises the account (name, email, sign-in, booster application, payout details, Riot IDs, logins). Orders and money records are kept without personal data."
    >
      <ul className="space-y-2">
        {requests.map((r) => {
          const u = requesters.get(r.userId);
          return (
            <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3 text-sm">
              <span className="font-medium">{u?.name ?? "User"}</span>
              <span className="text-zinc-400">{u?.email}</span>
              <span className="text-xs text-zinc-500">
                {u?.role?.toLowerCase()} · {r.requestedAt.toISOString().slice(0, 10)}
              </span>
              {r.reason ? <span className="text-zinc-300">“{r.reason}”</span> : null}
              <span className="ms-auto">
                <DeletionDecision requestId={r.id} />
              </span>
            </li>
          );
        })}
      </ul>
    </QueueSection>
  );
}

/** All users: search by name, email or id; filter by role. */
export async function UsersView({ q, role }: { q?: string; role?: string }) {
  const users = await listUsers({ q, role });
  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold">All users</h2>
      <form className="flex flex-wrap gap-2" action="/dashboard/admin">
        <input type="hidden" name="tab" value="boosters" />
        <input type="hidden" name="view" value="users" />
        <input name="q" defaultValue={q ?? ""} placeholder="Search name, email or id" className="w-72 rounded-md border border-white/10 bg-black/30 px-2.5 py-1.5 text-sm" />
        <select name="role" defaultValue={role ?? ""} className="rounded-md border border-white/10 bg-black/30 px-2.5 py-1.5 text-sm">
          <option value="">All roles</option>
          <option value="CUSTOMER">Customers</option>
          <option value="BOOSTER">Boosters</option>
          <option value="AFFILIATE">Affiliates</option>
          <option value="ADMIN">Admins</option>
        </select>
        <button type="submit" className="rounded-md bg-white/10 px-3 py-1.5 text-sm">
          Search
        </button>
      </form>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className={th}>Name</th>
              <th className={th}>Email</th>
              <th className={th}>Role</th>
              <th className={th}>Orders</th>
              <th className={th}>Joined</th>
              <th className={th}></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-white/5">
                <td className={td}>{u.deletedAt ? <span className="text-zinc-500">Deleted user</span> : u.name ?? "—"}</td>
                <td className={td}>{u.deletedAt ? "—" : u.email}</td>
                <td className={td}>
                  {u.role?.toLowerCase()}
                  {u.boosterProfile ? <span className="text-xs text-zinc-500"> · {u.boosterProfile.verificationStatus.toLowerCase()}</span> : null}
                </td>
                <td className={td}>{u._count.orders}</td>
                <td className={td}>{u.createdAt.toISOString().slice(0, 10)}</td>
                <td className={td}>
                  {u.boosterProfile ? (
                    <Link href={`/dashboard/admin/boosters/${u.id}`} className="text-violet-300 hover:underline">
                      Booster profile
                    </Link>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {users.length === 100 ? <p className="text-xs text-zinc-500">Showing the latest 100. Search to narrow down.</p> : null}
    </section>
  );
}
