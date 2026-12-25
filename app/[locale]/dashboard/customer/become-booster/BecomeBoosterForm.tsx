"use client";

import { useCallback, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { boosterApplicationSchema } from "@/lib/boosters/application-schema";
import { applicationErrorKey, LANGUAGE_CODES, TIME_SLOT_KEYS } from "@/lib/boosters/application-text";
import { getGames } from "@/lib/catalog/games";
import { getRankSystemsByGame } from "@/lib/catalog/rank-systems";
import { RankPicker } from "@/components/configurator/RankPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/ui/toast";
import { Minus, Plus, ArrowRight } from "lucide-react";

/** Stored in English (the admin screens read them); shown in the page's language. */
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
const TIME_SLOTS = Object.keys(TIME_SLOT_KEYS);
const LANGUAGES = [...Object.keys(LANGUAGE_CODES), "Other"];

type RankSelection = { tierId: string; divisionId: string | null };

type GameEntry = {
  gameSlug: string;
  region: string;
  currentRank: RankSelection;
  peakRank: RankSelection;
  mainRole: string;
  yearsExperience: number;
  proofUrl: string;
};

type FormValues = {
  personal: {
    fullName: string;
    country: string;
    phoneNumber: string;
    discordUsername: string;
  };
  games: GameEntry[];
  experience: {
    biography: string;
    previousExperience: string;
    achievements: string;
    portfolioLinks: string[];
  };
  availability: {
    languages: string[];
    availableDays: string[];
    availableTimeSlots: string[];
    timezone: string;
  };
  declaration: {
    codeOfConduct: boolean;
    informationAccurate: boolean;
  };
};

const defaultRank = (tierId: string): RankSelection => ({ tierId, divisionId: null });

const emptyGameEntry = (gameSlug: string): GameEntry => ({
  gameSlug,
  region: "",
  currentRank: defaultRank("iron"),
  peakRank: defaultRank("iron"),
  mainRole: "",
  yearsExperience: 0,
  proofUrl: "",
});

const baseForm = (): FormValues => ({
  personal: { fullName: "", country: "", phoneNumber: "", discordUsername: "" },
  games: [emptyGameEntry("league-of-legends")],
  experience: { biography: "", previousExperience: "", achievements: "", portfolioLinks: [] },
  availability: { languages: [], availableDays: [], availableTimeSlots: [], timezone: "" },
  declaration: { codeOfConduct: false, informationAccurate: false },
});

export function BecomeBoosterForm({
  initialName,
  initialEmail,
  initialCountry,
  initialPhone,
}: {
  initialName: string;
  initialEmail: string;
  initialCountry: string;
  initialPhone: string;
}) {
  const { toast } = useToast();
  const t = useTranslations("BoosterForm");
  const locale = useLocale();
  const { dayLabel, languageLabel } = useMemo(() => {
    const upper = (v: string) => v.charAt(0).toLocaleUpperCase(locale) + v.slice(1);
    const weekday = new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" });
    const names = new Intl.DisplayNames([locale], { type: "language" });
    return {
      // 2024-01-01 was a Monday.
      dayLabel: (i: number) => upper(weekday.format(new Date(Date.UTC(2024, 0, 1 + i)))),
      languageLabel: (lang: string) => (LANGUAGE_CODES[lang] ? upper(names.of(LANGUAGE_CODES[lang]) ?? lang) : t("other")),
    };
  }, [locale, t]);
  const [form, setForm] = useState<FormValues>(() => ({
    ...baseForm(),
    personal: { ...baseForm().personal, fullName: initialName, country: initialCountry, phoneNumber: initialPhone },
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const setField = useCallback<(
    path: (string | number)[],
    value: unknown,
  ) => void>((path, value) => {
    setForm((draft) => {
      const next = JSON.parse(JSON.stringify(draft)) as Record<string, unknown>;
      let cursor: Record<string, unknown> = next;
      for (let i = 0; i < path.length - 1; i++) {
        cursor = cursor[path[i]] as Record<string, unknown>;
      }
      cursor[path[path.length - 1]] = value;
      return next as FormValues;
    });
  }, []);

  const gamesForSelection = useMemo(() => getGames(), []);

  const rankSystemForGame = useCallback(
    (gameSlug: string) => {
      const systems = getRankSystemsByGame(gameSlug);
      return systems[0];
    },
    [],
  );

  const addGame = useCallback(() => {
    const slug = gamesForSelection[0]?.slug;
    if (!slug) return;
    if (form.games.length >= 10) return;
    setForm((draft) => ({ ...draft, games: [...draft.games, emptyGameEntry(slug)] }));
  }, [form.games.length, gamesForSelection]);

  const removeGame = useCallback((index: number) => {
    setForm((draft) => ({ ...draft, games: draft.games.filter((_, i) => i !== index) }));
  }, []);

  const toggleMulti = useCallback(
    (path: string[], value: string) => {
      setForm((draft) => {
        const next = JSON.parse(JSON.stringify(draft)) as Record<string, unknown>;
        let cursor: Record<string, unknown> = next;
        for (let i = 0; i < path.length - 1; i++) {
          cursor = cursor[path[i]] as Record<string, unknown>;
        }
        const arr: string[] = cursor[path[path.length - 1]] as string[];
        cursor[path[path.length - 1]] = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
        return next as FormValues;
      });
    },
    [],
  );

  const validate = useCallback(() => {
    try {
      boosterApplicationSchema.parse(form);
      setErrors({});
      return true;
    } catch (err) {
      const next: Record<string, string> = {};
      if (err && typeof err === "object" && "issues" in err) {
        for (const issue of (err as { issues: { path: (string | number)[]; message: string }[] }).issues) {
          const path = issue.path.length === 0 ? "form" : issue.path.join(".");
          const key = applicationErrorKey(issue.message);
          next[path] = key ? t(key) : issue.message;
        }
      }
      setErrors(next);
      return false;
    }
  }, [form, t]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/booster/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        toast({
          title: t("failed"),
          description: res.status === 409 ? t("alreadyPending") : t(applicationErrorKey(json.error) ?? "failedText"),
          type: "destructive",
        });
        return;
      }

      setSubmitted(true);
      toast({
        type: "success",
        title: t("submitted"),
        description: t("submittedToast"),
      });
    } catch {
      toast({
        title: t("failed"),
        description: t("networkError"),
        type: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  /** The list's own error, or the first link that is not valid ("experience.portfolioLinks.0"). */
  const portfolioError = Object.entries(errors).find(([path]) => path.startsWith("experience.portfolioLinks"))?.[1];

  if (submitted) {
    return (
      <section className="rounded-xl border border-white/10 bg-white/5 p-6">
        <div className="flex items-center gap-3 mb-4">
          <span className="size-6 text-emerald-400">✓</span>
          <h2 className="text-lg font-bold text-white">{t("submitted")}</h2>
        </div>
        <p className="mb-4 text-sm text-zinc-400">{t("submittedText")}</p>
        <h3 className="text-sm font-semibold text-white">{t("next")}</h3>
        <p className="mt-1 text-sm text-zinc-400">{t("nextText")}</p>
        <Button asChild className="mt-6">
          <Link href="/dashboard/customer">{t("back")}</Link>
        </Button>
      </section>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* A. Personal information */}
      <section className="rounded-xl border border-white/10 bg-white/5 p-6">
        <div className="mb-4 flex items-center gap-2">
          <span className="size-5 text-violet-400">A</span>
          <h3 className="text-base font-semibold text-white">{t("personal")}</h3>
        </div>
        <p className="mb-6 text-sm text-zinc-400">{t("personalText")}</p>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-3">
            <Label htmlFor="full-name">{t("fullName")} <span className="text-zinc-500">{t("prefilled")}</span></Label>
            <Input id="full-name" defaultValue={form.personal.fullName} disabled readOnly />
            <p className="mt-1 text-xs text-zinc-500">{t("emailNote")}</p>
          </div>
          <div>
            <Label htmlFor="email">{t("email")} <span className="text-zinc-500">{t("readOnly")}</span></Label>
            <Input id="email" defaultValue={initialEmail} disabled readOnly />
          </div>
          <div>
            <Label htmlFor="country">{t("country")} <span className="text-rose-500">*</span></Label>
            <Input
              id="country"
              value={form.personal.country}
              onChange={(e) => setField(["personal", "country"], e.target.value)}
              placeholder={t("countryExample")}
            />
            {errors["personal.country"] && (
              <p className="mt-1 text-xs text-rose-400">{errors["personal.country"]}</p>
            )}
          </div>
          <div>
            <Label htmlFor="phone-number">{t("phone")}</Label>
            <Input
              id="phone-number"
              type="tel"
              value={form.personal.phoneNumber}
              onChange={(e) => setField(["personal", "phoneNumber"], e.target.value)}
              placeholder="+49 123 456789"
            />
            {errors["personal.phoneNumber"] && (
              <p className="mt-1 text-xs text-rose-400">{errors["personal.phoneNumber"]}</p>
            )}
            <p className="mt-1 text-xs text-zinc-500">{t("optional")}</p>
          </div>
          <div>
            <Label htmlFor="discord-username">{t("discord")} <span className="text-rose-500">*</span></Label>
            <Input
              id="discord-username"
              value={form.personal.discordUsername}
              onChange={(e) => setField(["personal", "discordUsername"], e.target.value)}
              placeholder="PlayerName#1234"
            />
            {errors["personal.discordUsername"] && (
              <p className="mt-1 text-xs text-rose-400">{errors["personal.discordUsername"]}</p>
            )}
            <p className="mt-1 text-xs text-zinc-500">{t("discordNote")}</p>
          </div>
        </div>
      </section>

      {/* B. Gaming expertise */}
      <section className="rounded-xl border border-white/10 bg-white/5 p-6">
        <div className="mb-4 flex items-center gap-2">
          <span className="size-5 text-violet-400">B</span>
          <h3 className="text-base font-semibold text-white">{t("expertise")}</h3>
        </div>
        <p className="mb-6 text-sm text-zinc-400">{t("expertiseText")}</p>

        <div className="space-y-4">
          {form.games.map((game, index) => (
            <div key={index} className="rounded-lg border border-white/10 bg-white/3 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-white">{t("gameNumber", { number: index + 1 })}</span>
                <button
                  type="button"
                  onClick={() => removeGame(index)}
                  disabled={form.games.length === 1}
                  className="p-1.5 text-zinc-500 hover:text-white disabled:opacity-50 disabled:pointer-events-none"
                  aria-label={t("removeGame")}
                >
                  <Minus className="size-4" />
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-1">
                  <Label htmlFor={`game-${index}`}>{t("game")} <span className="text-rose-500">*</span></Label>
                  <select
                    id={`game-${index}`}
                    className="w-full rounded-lg border border-white/15 bg-[#111319] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                    value={game.gameSlug}
                    onChange={(e) =>
                      setField(["games", index, "gameSlug"], e.target.value)
                    }
                  >
                    {gamesForSelection.map((g) => (
                      <option key={g.slug} value={g.slug}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor={`region-${index}`}>{t("region")} <span className="text-rose-500">*</span></Label>
                  <Input
                    id={`region-${index}`}
                    value={game.region}
                    onChange={(e) => setField(["games", index, "region"], e.target.value)}
                    placeholder={t("regionExample")}
                  />
                  {errors[`games.${index}.region`] && (
                    <p className="mt-1 text-xs text-rose-400">{errors[`games.${index}.region`]}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor={`current-rank-${index}`}>{t("currentRank")} <span className="text-rose-500">*</span></Label>
                  <RankPicker
                    rankSystem={rankSystemForGame(game.gameSlug)}
                    value={game.currentRank}
                    onChange={(selection) => setField(["games", index, "currentRank"], selection)}
                    label={t("currentRank")}
                  />
                  {errors[`games.${index}.currentRank`] && (
                    <p className="mt-1 text-xs text-rose-400">{errors[`games.${index}.currentRank`]}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor={`peak-rank-${index}`}>{t("peakRank")} <span className="text-rose-500">*</span></Label>
                  <RankPicker
                    rankSystem={rankSystemForGame(game.gameSlug)}
                    value={game.peakRank}
                    onChange={(selection) => setField(["games", index, "peakRank"], selection)}
                    label={t("peakRank")}
                  />
                  {errors[`games.${index}.peakRank`] && (
                    <p className="mt-1 text-xs text-rose-400">{errors[`games.${index}.peakRank`]}</p>
                  )}
                </div>
                <div className="md:col-span-1">
                  <Label htmlFor={`main-role-${index}`}>{t("mainRole")} <span className="text-rose-500">*</span></Label>
                  <Input
                    id={`main-role-${index}`}
                    value={game.mainRole}
                    onChange={(e) => setField(["games", index, "mainRole"], e.target.value)}
                    placeholder={t("mainRoleExample")}
                  />
                  {errors[`games.${index}.mainRole`] && (
                    <p className="mt-1 text-xs text-rose-400">{errors[`games.${index}.mainRole`]}</p>
                  )}
                </div>
                <div className="md:col-span-1">
                  <Label htmlFor={`years-${index}`}>{t("years")} <span className="text-rose-500">*</span></Label>
                  <Input
                    id={`years-${index}`}
                    type="number"
                    min={0}
                    max={50}
                    value={String(game.yearsExperience || 0)}
                    onChange={(e) =>
                      setField(["games", index, "yearsExperience"], Number(e.target.value) || 0)
                    }
                  />
                  {errors[`games.${index}.yearsExperience`] && (
                    <p className="mt-1 text-xs text-rose-400">{errors[`games.${index}.yearsExperience`]}</p>
                  )}
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor={`proof-${index}`}>{t("proof")} <span className="text-rose-500">*</span></Label>
                  <Input
                    id={`proof-${index}`}
                    type="url"
                    value={game.proofUrl}
                    onChange={(e) => setField(["games", index, "proofUrl"], e.target.value)}
                    placeholder={t("proofExample")}
                  />
                  {errors[`games.${index}.proofUrl`] && (
                    <p className="mt-1 text-xs text-rose-400">{errors[`games.${index}.proofUrl`]}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div className="pt-2">
            <Button type="button" variant="outline" onClick={addGame} disabled={form.games.length >= 10}>
              <Plus className="me-2 size-4" />
              {t("addGame")}
            </Button>
            {errors.games && <p className="mt-2 text-xs text-rose-400">{errors.games}</p>}
          </div>
          {errors.form && <p className="mt-3 text-xs text-rose-400">{errors.form}</p>}
        </div>
      </section>

      {/* C. Experience and portfolio */}
      <section className="rounded-xl border border-white/10 bg-white/5 p-6">
        <div className="mb-4 flex items-center gap-2">
          <span className="size-5 text-violet-400">C</span>
          <h3 className="text-base font-semibold text-white">{t("experience")}</h3>
        </div>
        <p className="mb-6 text-sm text-zinc-400">{t("experienceText")}</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <Label htmlFor="biography">{t("bio")} <span className="text-rose-500">*</span></Label>
            <textarea
              id="biography"
              className="w-full rounded-lg border border-white/15 bg-[#111319] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              rows={5}
              value={form.experience.biography}
              onChange={(e) => setField(["experience", "biography"], e.target.value)}
              placeholder={t("bioExample")}
            />
            {errors["experience.biography"] && (
              <p className="mt-1 text-xs text-rose-400">{errors["experience.biography"]}</p>
            )}
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="previous-experience">{t("previous")}</Label>
            <textarea
              id="previous-experience"
              className="w-full rounded-lg border border-white/15 bg-[#111319] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              rows={3}
              value={form.experience.previousExperience}
              onChange={(e) => setField(["experience", "previousExperience"], e.target.value)}
              placeholder={t("previousExample")}
            />
            {errors["experience.previousExperience"] && (
              <p className="mt-1 text-xs text-rose-400">{errors["experience.previousExperience"]}</p>
            )}
            <p className="mt-1 text-xs text-zinc-500">{t("optional")}</p>
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="achievements">{t("achievements")}</Label>
            <textarea
              id="achievements"
              className="w-full rounded-lg border border-white/15 bg-[#111319] px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
              rows={3}
              value={form.experience.achievements}
              onChange={(e) => setField(["experience", "achievements"], e.target.value)}
              placeholder={t("achievementsExample")}
            />
            {errors["experience.achievements"] && (
              <p className="mt-1 text-xs text-rose-400">{errors["experience.achievements"]}</p>
            )}
            <p className="mt-1 text-xs text-zinc-500">{t("optional")}</p>
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="portfolio-links">{t("portfolio")}</Label>
            <div className="flex flex-wrap items-center gap-2">
              {form.experience.portfolioLinks.map((link, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={link}
                    onChange={(e) => {
                      const links = [...form.experience.portfolioLinks];
                      links[index] = e.target.value;
                      setField(["experience", "portfolioLinks"], links);
                    }}
                    placeholder="https://twitch.tv/..."
                    className="flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const links = form.experience.portfolioLinks.filter((_, i) => i !== index);
                      setField(["experience", "portfolioLinks"], links);
                    }}
                    className="p-1.5 text-zinc-500 hover:text-rose-400"
                    aria-label={t("removeLink")}
                  >
                    <Minus className="size-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setField(["experience", "portfolioLinks"], [...form.experience.portfolioLinks, ""])
                }
                className="text-xs text-zinc-400 hover:text-white underline"
              >
                {t("addLink")}
              </button>
              {portfolioError && <p className="mt-1 text-xs text-rose-400">{portfolioError}</p>}
              <p className="mt-1 text-xs text-zinc-500">{t("upToFive")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* D. Availability and declaration */}
      <section className="rounded-xl border border-white/10 bg-white/5 p-6">
        <div className="mb-4 flex items-center gap-2">
          <span className="size-5 text-violet-400">D</span>
          <h3 className="text-base font-semibold text-white">{t("availability")}</h3>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-1">
            <Label>{t("languages")} <span className="text-rose-500">*</span></Label>
            <div className="flex flex-wrap gap-2">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  role="checkbox"
                  aria-checked={form.availability.languages.includes(lang)}
                  onClick={() => toggleMulti(["availability", "languages"], lang)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    form.availability.languages.includes(lang)
                      ? "border-violet-500 bg-violet-500/20 text-violet-300"
                      : "border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10",
                  )}
                >
                  {languageLabel(lang)}
                </button>
              ))}
            </div>
            {errors["availability.languages"] && (
              <p className="mt-1 text-xs text-rose-400">{errors["availability.languages"]}</p>
            )}
          </div>
          <div className="md:col-span-1">
            <Label>{t("days")} <span className="text-rose-500">*</span></Label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((day, i) => (
                <button
                  key={day}
                  type="button"
                  role="checkbox"
                  aria-checked={form.availability.availableDays.includes(day)}
                  onClick={() => toggleMulti(["availability", "availableDays"], day)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    form.availability.availableDays.includes(day)
                      ? "border-violet-500 bg-violet-500/20 text-violet-300"
                      : "border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10",
                  )}
                >
                  {dayLabel(i)}
                </button>
              ))}
            </div>
            {errors["availability.availableDays"] && (
              <p className="mt-1 text-xs text-rose-400">{errors["availability.availableDays"]}</p>
            )}
          </div>
          <div className="md:col-span-1">
            <Label>{t("slots")} <span className="text-rose-500">*</span></Label>
            <div className="flex flex-wrap gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  role="checkbox"
                  aria-checked={form.availability.availableTimeSlots.includes(slot)}
                  onClick={() => toggleMulti(["availability", "availableTimeSlots"], slot)}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                    form.availability.availableTimeSlots.includes(slot)
                      ? "border-violet-500 bg-violet-500/20 text-violet-300"
                      : "border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10",
                  )}
                >
                  {t(TIME_SLOT_KEYS[slot])} <span dir="ltr">({slot.match(/\d\d:\d\d-\d\d:\d\d/)?.[0]})</span>
                </button>
              ))}
            </div>
            {errors["availability.availableTimeSlots"] && (
              <p className="mt-1 text-xs text-rose-400">{errors["availability.availableTimeSlots"]}</p>
            )}
          </div>
          <div className="md:col-span-1">
            <Label htmlFor="timezone">{t("timezone")}</Label>
            <Input
              id="timezone"
              value={form.availability.timezone}
              onChange={(e) => setField(["availability", "timezone"], e.target.value)}
              placeholder={t("timezoneExample")}
            />
            {errors["availability.timezone"] && (
              <p className="mt-1 text-xs text-rose-400">{errors["availability.timezone"]}</p>
            )}
            <p className="mt-1 text-xs text-zinc-500">{t("optional")}</p>
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-white/10 bg-white/5 p-5">
          <h4 className="mb-3 text-sm font-semibold text-white">{t("declaration")}</h4>
          <div className="space-y-3">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.declaration.codeOfConduct}
                onChange={(e) =>
                  setField(["declaration", "codeOfConduct"], e.target.checked)
                }
                className="rounded border-white/15 bg-[#111319] text-violet-500 focus:ring-violet-500/50"
              />
              <div>
                <span className="text-sm text-white">{t("conduct")}</span>
                <span className="text-rose-500">*</span>
              </div>
              {errors["declaration.codeOfConduct"] && (
                <p className="mt-0.5 text-xs text-rose-400">{errors["declaration.codeOfConduct"]}</p>
              )}
            </label>
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.declaration.informationAccurate}
                onChange={(e) =>
                  setField(["declaration", "informationAccurate"], e.target.checked)
                }
                className="rounded border-white/15 bg-[#111319] text-violet-500 focus:ring-violet-500/50"
              />
              <div>
                <span className="text-sm text-white">{t("accurate")}</span>
                <span className="text-rose-500">*</span>
              </div>
              {errors["declaration.informationAccurate"] && (
                <p className="mt-0.5 text-xs text-rose-400">{errors["declaration.informationAccurate"]}</p>
              )}
            </label>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 w-full sm:w-auto"
        >
          {isSubmitting ? t("submitting") : t("submit")}
          <ArrowRight className="ms-2 size-4" />
        </Button>
      </section>
    </form>
  );
}
