import type { Game } from '@/types/game'
import { ArrowRight } from 'lucide-react'
import { Link } from "@/i18n/navigation";
import { useTranslations } from 'next-intl'
import { gamePath } from '@/lib/seo/short-paths'

export function RelatedGames({ games }: { games: Game[] }) {
  const t = useTranslations('Game')
  if (games.length === 0) return null

  return (
    <section className="gs">
      <div className="gs-in">
        <div className="mb-10">
          <div>
            <div className="gs-eyebrow">
              {t('otherArenas')}
            </div>
            <h2>
              {t('keepExploring')}
            </h2>
          </div>
        </div>
        <div className="gd-grid gd-two">
          {games.map((game) => (
            <Link
              key={game.slug}
              href={gamePath(game.slug)}
              className="gd-card"
            >
              <div className="gd-pic">
                <img
                  src={game.image}
                  alt={t('artwork', { name: game.name })}
                />
              </div>
              <div className="gd-body">
                <h3>{game.name}</h3>
                <p>{game.description}</p>
                <span className="gd-go mt-5">
                  {t('viewGame')}
                  <ArrowRight className="size-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}