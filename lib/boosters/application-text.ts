import type en from "@/messages/en.json";

type FormText = keyof (typeof en)["BoosterForm"];

/**
 * The application's rules (application-schema.ts) report errors in English;
 * the form shows them in the page's language through these message keys.
 */
const ERROR_KEYS: Record<string, FormText> = {
  "Select a tier": "errPick",
  "Select a game": "errPick",
  "Region is required": "errRequired",
  "Region is too long": "errTooLong",
  "Main role is required": "errRequired",
  "Main role is too long": "errTooLong",
  "Years must be a whole number": "errYears",
  "Years cannot be negative": "errYears",
  "Years cannot exceed 50": "errYears",
  "Enter a valid link": "errLink",
  "Link is too long": "errTooLong",
  "Use an https:// link": "errLink",
  "Full name must be at least 2 characters": "errName",
  "Full name is too long": "errTooLong",
  "Country is required": "errRequired",
  "Country is too long": "errTooLong",
  "Phone number is too long": "errTooLong",
  "Discord username is required": "errRequired",
  "Discord username is too long": "errTooLong",
  "Select at least one game": "errGames",
  "You can select up to 10 games": "errGames",
  "Biography must be at least 10 characters": "errBio",
  "Biography is too long": "errTooLong",
  "Too long": "errTooLong",
  "Invalid URL": "errLink",
  "Up to 5 portfolio links": "errLinks",
  "Select at least one language": "errPick",
  "Select at least one day": "errPick",
  "Select at least one time slot": "errPick",
  "Timezone is too long": "errTooLong",
  "You must agree to the code of conduct": "errConduct",
  "You must confirm your information is accurate": "errAccurate",
};

export function applicationErrorKey(message: unknown): FormText | undefined {
  return typeof message === "string" ? ERROR_KEYS[message] : undefined;
}

/** Time slots as stored in the application -> their name in the page's language. */
export const TIME_SLOT_KEYS: Record<string, FormText> = {
  "Morning (06:00-12:00)": "morning",
  "Afternoon (12:00-17:00)": "afternoon",
  "Evening (17:00-22:00)": "evening",
  "Night (22:00-02:00)": "night",
};

/** Languages as stored in the application -> code used to show their name. */
export const LANGUAGE_CODES: Record<string, string> = {
  English: "en",
  Spanish: "es",
  French: "fr",
  German: "de",
  Portuguese: "pt",
  Italian: "it",
  Dutch: "nl",
  Polish: "pl",
  Turkish: "tr",
  Arabic: "ar",
  Russian: "ru",
  Chinese: "zh",
  Japanese: "ja",
  Korean: "ko",
};
