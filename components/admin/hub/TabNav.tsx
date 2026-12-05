import { Link } from "@/i18n/navigation";

export type NavItem = { id: string; label: string; href: string; count?: number };

function Badge({ n }: { n?: number }) {
  if (!n) return null;
  return <span className="ms-1.5 rounded-full bg-amber-400/90 px-1.5 py-px text-[11px] font-bold text-black tabular-nums">{n}</span>;
}

/** Main tabs of the admin page. */
export function TabNav({ items, active }: { items: NavItem[]; active: string }) {
  return (
    <nav aria-label="Admin sections" className="flex flex-wrap gap-1 border-b border-white/10">
      {items.map((t) => (
        <Link
          key={t.id}
          href={t.href}
          aria-current={t.id === active ? "page" : undefined}
          className={`-mb-px inline-flex items-center border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
            t.id === active ? "border-violet-400 text-white" : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          {t.label}
          <Badge n={t.count} />
        </Link>
      ))}
    </nav>
  );
}

/** Second row of choices inside a tab. */
export function SubNav({ items, active }: { items: NavItem[]; active: string }) {
  return (
    <nav aria-label="Views" className="flex flex-wrap gap-2 text-sm">
      {items.map((v) => (
        <Link
          key={v.id}
          href={v.href}
          aria-current={v.id === active ? "page" : undefined}
          className={`inline-flex items-center rounded-full px-3 py-1 ${v.id === active ? "bg-white/15 text-white" : "bg-white/5 text-zinc-400 hover:text-zinc-200"}`}
        >
          {v.label}
          <Badge n={v.count} />
        </Link>
      ))}
    </nav>
  );
}
