"use client";

import { useEffect, useState } from "react";
import { getProviders, signIn } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/auth/google-icon";
import { Spinner } from "@/components/auth/auth-ui";
import { safeCallbackPath } from "@/lib/auth/safe-callback";

export type OAuthProvider = "google" | "discord";

function DiscordIcon() {
  return (
    <svg className="me-2 h-4 w-4" viewBox="0 0 24 24" fill="#5865F2" aria-hidden>
      <path d="M20.32 4.37A19.8 19.8 0 0 0 15.4 2.84a13.8 13.8 0 0 0-.63 1.29 18.4 18.4 0 0 0-5.5 0 13 13 0 0 0-.64-1.29 19.7 19.7 0 0 0-4.92 1.53C.6 9.05-.24 13.6.18 18.1a19.9 19.9 0 0 0 6.04 3.05c.49-.66.92-1.36 1.29-2.1a12.9 12.9 0 0 1-2.03-.97c.17-.12.34-.25.5-.38a14.2 14.2 0 0 0 12.06 0c.16.13.33.26.5.38-.65.38-1.33.71-2.04.97.37.74.8 1.44 1.29 2.1a19.8 19.8 0 0 0 6.04-3.05c.5-5.2-.84-9.72-3.51-13.73ZM8.02 15.33c-1.18 0-2.15-1.08-2.15-2.42s.95-2.42 2.15-2.42c1.2 0 2.17 1.09 2.15 2.42 0 1.34-.95 2.42-2.15 2.42Zm7.96 0c-1.18 0-2.15-1.08-2.15-2.42s.95-2.42 2.15-2.42c1.2 0 2.17 1.09 2.15 2.42 0 1.34-.94 2.42-2.15 2.42Z" />
    </svg>
  );
}

const buttonClass =
  "h-11 w-full gap-2.5 border-white/10 bg-white/[0.03] font-medium text-white hover:bg-white/[0.07] hover:text-white";

/**
 * "Continue with Google / Discord". Discord only shows when the server has it
 * configured (AUTH_DISCORD_ID / AUTH_DISCORD_SECRET), read from /api/auth/providers.
 */
export function OAuthButtons({
  busy,
  loading,
  onStart,
  onError,
  callbackUrl,
  compact = false,
}: {
  busy: boolean;
  loading: string | null;
  onStart: (provider: OAuthProvider) => void;
  onError: (message: string) => void;
  /** Where to come back after signing in (default: the page's ?callbackUrl=). */
  callbackUrl?: string;
  /** Side-by-side smaller buttons (checkout). */
  compact?: boolean;
}) {
  const t = useTranslations("Auth");
  const [discord, setDiscord] = useState(false);

  useEffect(() => {
    let alive = true;
    getProviders()
      .then((p) => {
        if (alive) setDiscord(Boolean(p?.discord));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function go(provider: OAuthProvider) {
    onStart(provider);
    try {
      await signIn(provider, {
        callbackUrl: safeCallbackPath(callbackUrl ?? new URLSearchParams(window.location.search).get("callbackUrl")),
      });
    } catch {
      onError(t(provider === "google" ? "googleFailed" : "discordFailed"));
    }
  }

  const cls = compact ? `${buttonClass} h-9 min-w-0 flex-1 text-xs` : buttonClass;
  return (
    <div className={compact ? "flex gap-2" : "space-y-2.5"}>
      <Button type="button" variant="outline" className={cls} disabled={busy} onClick={() => void go("google")}>
        {loading === "google" ? <Spinner /> : <GoogleIcon />}
        {compact ? "Google" : t("google")}
      </Button>
      {discord ? (
        <Button type="button" variant="outline" className={cls} disabled={busy} onClick={() => void go("discord")}>
          {loading === "discord" ? <Spinner /> : <DiscordIcon />}
            {compact ? "Discord" : t("discord")}
        </Button>
      ) : null}
    </div>
  );
}

/** Message for next-auth's ?error= on the sign-in page, or null. */
export function oauthErrorKey(code: string | null): "oauthLinked" | "discordEmail" | "oauthFailed" | null {
  if (!code) return null;
  if (code === "OAuthAccountNotLinked") return "oauthLinked";
  if (code === "DiscordEmail") return "discordEmail";
  if (code === "CredentialsSignin" || code === "SessionRequired") return null;
  return "oauthFailed";
}
