import { ChevronDown } from 'lucide-react'
import type { HomeContent } from '@/lib/content/home'
import { InlineLinks } from '@/components/seo/InlineLinks'

/**
 * Home page text sections from the client PDFs (2026-12-04): the League of
 * Legends introduction, the scrollable buying guide and the grouped FAQ.
 * Server-rendered and without JavaScript: the FAQ uses <details>.
 */

const eyebrowClass = 'mb-4 text-xs font-medium uppercase tracking-[0.2em]'

export function LolIntroSection({ content, eyebrow }: { content: HomeContent; eyebrow: string }) {
  const { intro, sections } = content
  return (
    <section id="league-of-legends-boosting" className="scroll-mt-24 border-t border-white/[0.06] py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className={`${eyebrowClass} text-violet-300`}>{eyebrow}</div>
            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">{intro.title}</h2>
            <div className="mt-8 space-y-5 text-sm leading-7 text-zinc-400">
              {intro.paras.map((p, i) => <p key={i}><InlineLinks text={p} /></p>)}
            </div>
          </div>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {sections.map((s) => (
              <article key={s.title} className="py-9 first:pt-8">
                <h3 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">{s.title}</h3>
                <div className="mt-4 max-w-[68ch] space-y-4 text-sm leading-7 text-zinc-400">
                  {s.paras.map((p, i) => <p key={i}><InlineLinks text={p} /></p>)}
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function BoostGuideSection({ content, eyebrow }: { content: HomeContent; eyebrow: string }) {
  const { guide } = content
  return (
    <section id="boost-guide" className="scroll-mt-24 border-t border-white/[0.06] bg-[#0e0f14] py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:px-10">
        <div>
          <div className={`${eyebrowClass} text-cyan-300`}>{eyebrow}</div>
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">{guide.title}</h2>
          <ol className="mt-8 hidden space-y-3 text-sm text-zinc-500 lg:block">
            {guide.parts.map((part, i) => (
              <li key={part.title}><a href={`#boost-guide-${i + 1}`} className="hover:text-white focus-visible:text-white focus-visible:outline-none">{part.title}</a></li>
            ))}
          </ol>
        </div>
        <div className="relative">
          {/* The scrollable panel: keyboard users can focus it and scroll with the arrow keys. */}
          <div
            role="region"
            aria-label={guide.title}
            tabIndex={0}
            className="max-h-[34rem] overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-[#12131a] px-6 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400 sm:px-9 [scrollbar-color:rgba(167,139,250,0.4)_transparent]"
          >
            {guide.parts.map((part, i) => (
              <div key={part.title} id={`boost-guide-${i + 1}`} className="scroll-mt-4 border-b border-white/10 py-8 last:border-b-0">
                <h3 className="text-lg font-semibold text-white">{part.title}</h3>
                <div className="mt-3 max-w-[68ch] space-y-4 text-sm leading-7 text-zinc-400">
                  {part.paras.map((p, j) => <p key={j}>{p}</p>)}
                </div>
              </div>
            ))}
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-x-px bottom-px h-16 rounded-b-2xl bg-gradient-to-t from-[#12131a] to-transparent" />
        </div>
      </div>
    </section>
  )
}

export function FaqSection({ content, eyebrow, title }: { content: HomeContent; eyebrow: string; title: React.ReactNode }) {
  return (
    <section id="faq" className="scroll-mt-24 border-t border-white/[0.06] py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:px-10">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className={`${eyebrowClass} text-cyan-300`}>{eyebrow}</div>
          <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">{title}</h2>
          <nav className="mt-8 flex flex-wrap gap-2 lg:flex-col lg:items-start">
            {content.faq.map((g, i) => (
              <a key={g.group} href={`#faq-${i + 1}`} className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-zinc-400 hover:border-white/25 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400 lg:rounded-none lg:border-0 lg:px-0 lg:py-0 lg:text-sm">
                {g.group}
              </a>
            ))}
          </nav>
        </div>
        <div className="space-y-12">
          {content.faq.map((g, gi) => (
            <div key={g.group} id={`faq-${gi + 1}`} className="scroll-mt-28">
              <h3 className="mb-2 text-sm font-semibold text-violet-300">{g.group}</h3>
              <div className="border-t border-white/10">
                {g.items.map((item, i) => (
                  <details key={item.q} className="group border-b border-white/10" open={gi === 0 && i === 0}>
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-start text-sm font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400 [&::-webkit-details-marker]:hidden">
                      <span>{item.q}</span>
                      <ChevronDown aria-hidden className="shrink-0 text-zinc-500 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="max-w-2xl space-y-3 pb-5 pe-10 text-sm leading-6 text-zinc-400">
                      {item.a.map((p, j) => <p key={j}>{p}</p>)}
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
