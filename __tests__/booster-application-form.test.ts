import { afterEach, describe, expect, it, vi } from "vitest";
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { NextIntlClientProvider } from "next-intl";
import { boosterApplicationSchema } from "@/lib/boosters/application-schema";
import { applicationErrorKey } from "@/lib/boosters/application-text";
import de from "@/messages/de.json";

const toast = vi.fn();
// The shared setup forces English; this test needs the real, German one.
vi.mock("next-intl", async (original) => await original<typeof import("next-intl")>());
vi.mock("@/components/ui/toast", () => ({ useToast: () => ({ toast }) }));
vi.mock("@/i18n/navigation", () => ({
  Link: ({ children, ...p }: { href: string; children: ReactNode }) => createElement("a", p, children),
}));

import { BecomeBoosterForm } from "@/app/[locale]/dashboard/customer/become-booster/BecomeBoosterForm";

const rank = { tierId: "gold", divisionId: null };
const valid = () => ({
  personal: { fullName: "Test Player", country: "Germany", phoneNumber: "", discordUsername: "test" },
  games: [{ gameSlug: "league-of-legends", region: "EUW", currentRank: rank, peakRank: rank, mainRole: "Mid", yearsExperience: 3, proofUrl: "https://op.gg/x" }],
  experience: { biography: "Ten characters and more", previousExperience: "", achievements: "", portfolioLinks: [] as string[] },
  availability: { languages: ["English"], availableDays: ["Monday"], availableTimeSlots: ["Night (22:00-02:00)"], timezone: "" },
  declaration: { codeOfConduct: true, informationAccurate: true },
});

let root: Root;
function show() {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  const form = createElement(BecomeBoosterForm, { initialName: "Test Player", initialEmail: "t@example.com", initialCountry: "", initialPhone: "" });
  act(() => root.render(createElement(NextIntlClientProvider, { locale: "de", messages: de, timeZone: "UTC" } as never, form)));
}
/** Innermost elements showing exactly this text. */
const all = (text: string) => [...document.querySelectorAll<HTMLElement>("body *")].filter((e) => e.textContent?.trim() === text && ![...e.children].some((c) => c.textContent?.trim() === text));
const click = (e: HTMLElement) => act(() => e.click());
const submit = () => act(async () => { document.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
function type(id: string, value: string) {
  const e = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement;
  const proto = e instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  act(() => { Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(e, value); e.dispatchEvent(new Event("input", { bubbles: true })); });
}

describe("booster application", () => {
  afterEach(() => {
    if (root) act(() => root.unmount());
    document.body.innerHTML = "";
    vi.unstubAllGlobals();
  });

  it("accepts an empty phone number, which the form calls optional", () => {
    expect(boosterApplicationSchema.safeParse(valid()).success).toBe(true);
  });

  it("has a translated text for every rule", () => {
    const long = "x".repeat(3000);
    const bad = [
      {
        personal: { fullName: "", country: "", phoneNumber: long, discordUsername: "" },
        games: [{ gameSlug: "", region: "", currentRank: { tierId: "", divisionId: null }, peakRank: rank, mainRole: "", yearsExperience: -1, proofUrl: "x" }],
        experience: { biography: "", previousExperience: long, achievements: long, portfolioLinks: ["", "", "", "", "", ""] },
        availability: { languages: [], availableDays: [], availableTimeSlots: [], timezone: long },
        declaration: { codeOfConduct: false, informationAccurate: false },
      },
      {
        ...valid(),
        personal: { fullName: long, country: long, phoneNumber: "", discordUsername: long },
        games: Array.from({ length: 11 }, () => ({ ...valid().games[0], region: long, mainRole: long, yearsExperience: 50.5, proofUrl: `http://a.com/${long}` })),
        experience: { ...valid().experience, biography: long },
      },
      { ...valid(), games: [] },
    ];
    const messages = bad.flatMap((b) => boosterApplicationSchema.safeParse(b).error!.issues.map((i) => i.message));
    expect(messages.length).toBeGreaterThan(25);
    expect([...new Set(messages)].filter((m) => !applicationErrorKey(m))).toEqual([]);
  });

  it("shows labels, days, languages and errors in German", async () => {
    show();
    for (const text of ["Montag", "Englisch", "Bewerbung absenden", "Spielerfahrung"]) expect(all(text), text).toHaveLength(1);
    click(all("Link hinzufügen")[0]);
    await submit();
    expect(all("Dieses Feld ist erforderlich").length).toBeGreaterThan(2);
    expect(all("Du musst dem Verhaltenskodex zustimmen")).toHaveLength(1);
    // Proof link and the empty portfolio link: both are shown.
    expect(all("Gib einen gültigen Link ein, der mit https:// beginnt")).toHaveLength(2);
  });

  it("sends English values, and the button afterwards goes back without sending again", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ ok: true }) });
    show();
    vi.stubGlobal("fetch", fetchMock);
    type("country", "Deutschland");
    type("discord-username", "test");
    type("region-0", "EUW");
    type("main-role-0", "Mid");
    type("proof-0", "https://op.gg/x");
    type("biography", "Zehn Zeichen und mehr");
    for (const text of ["Deutsch", "Montag", "Nacht (22:00-02:00)"]) click(all(text)[0]);
    document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach(click);
    await submit();
    const back = all("Zurück zu meinem Dashboard");
    expect(back).toHaveLength(1);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.availability).toMatchObject({ languages: ["German"], availableDays: ["Monday"], availableTimeSlots: ["Night (22:00-02:00)"] });
    click(back[0]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
