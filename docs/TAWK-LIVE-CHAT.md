# Live chat with tawk.to

Since 2026-12-10 the site's live chat is tawk.to (free plan). It replaced the
site's own chat widget (`components/support/LiveChat.tsx`, removed). Order chat
and support tickets are unchanged.

## What is in the code

| Piece | File |
| --- | --- |
| Chat button and tawk.to loader | `components/support/TawkChat.tsx` |
| Who the visitor is (secure mode) | `app/api/support/tawk-identity/route.ts`, `lib/support/tawk.ts` |
| Transcripts saved to support history | `app/api/webhooks/tawk/route.ts`, `lib/support/tawk.ts` |
| Allowed tawk.to hosts | `next.config.ts` (Content-Security-Policy, `TAWK`) |

How it behaves:

- **Privacy first.** Nothing from tawk.to loads until the visitor clicks
  "Chat with us". After that click the choice is remembered in the browser, and
  on later visits the widget loads by itself 3 seconds after the page.
- **Guests can chat.** No account needed: good for questions before buying.
- **Signed-in users are identified** with secure mode: name, email and a hash
  made on the server with `TAWK_API_KEY`. The agent also sees `user-id`,
  `role`, `orders`, `active-order` and `active-order-link` (a link to the admin
  order page), and the tags `customer` / `booster`, `active-order`,
  `past-customer` or `no-orders`.
- **Admins never see the widget** (they answer in tawk.to), and it is hidden on
  `/dashboard/admin` pages.
- **Languages.** tawk.to sets the language per widget in its dashboard. With
  `NEXT_PUBLIC_TAWK_WIDGETS` each site language can use its own widget; when
  the visitor switches language the widget switches too.
- **Transcripts.** When a chat ends, tawk.to calls the webhook. If the visitor's
  email belongs to an account, the conversation is saved as a **closed**
  support ticket "Live chat #…" on that account (admin Support page and the
  customer's own ticket list). Guest chats stay in tawk.to only.

## Setup (once, about 15 minutes)

1. Create a free account at tawk.to and add a property for www.legendsboost.com.
2. **Widget IDs.** Administration > Channels > Chat Widget. The embed code
   contains `https://embed.tawk.to/<PROPERTY_ID>/<WIDGET_ID>`. Put them in
   `NEXT_PUBLIC_TAWK_PROPERTY_ID` and `NEXT_PUBLIC_TAWK_WIDGET_ID`.
   You do not paste the embed code anywhere: the site adds it.
3. **Secure mode.** Administration > Settings > Property Settings: copy the
   API Key into `TAWK_API_KEY` and turn Secure Mode on.
4. **Webhook.** Administration > Settings > Webhooks > Create: URL
   `https://www.legendsboost.com/api/webhooks/tawk`, event
   "Chat Transcript Created". Copy its secret into `TAWK_WEBHOOK_SECRET`.
5. **Language widgets (optional).** Create a widget per language
   (Administration > Chat Widget > add widget, then Widget Content > Language),
   and list them: `NEXT_PUBLIC_TAWK_WIDGETS="fr=PROP/WIDGET,ar=PROP/WIDGET"`.
6. Set the variables on Hostinger (Node.js app > Environment variables) and
   **rebuild**: `NEXT_PUBLIC_*` values are baked in at build time.
7. Install the tawk.to app (iOS, Android, Windows or macOS) on the phones and
   computers of whoever answers chats.

## Free features to set up in the tawk.to dashboard

These need no code; configure them in tawk.to:

- **Widget look:** colour (use the site violet `#8B5CF6`), position bottom right,
  the bubble text, your logo and agent photos.
- **Pre-chat form:** ask guests for name and email before the chat (so their
  transcript can be linked when they have an account).
- **Offline form:** when nobody is online, visitors leave a message; it
  becomes a tawk.to ticket and is emailed to you.
- **Shortcuts:** saved answers (`/price`, `/eta`, `/refund`…) for the
  questions you get every day.
- **Triggers:** automatic messages, e.g. after 30 seconds on a game or
  checkout page: "Questions about your boost? We're online."
- **Knowledge base:** a free help center with your FAQ, shown in the widget.
- **Ticketing, contacts, chat ratings and transcripts by email.**
- **Schedule:** your support hours; outside them the offline form shows.
- **Agents:** invite each team member with their own login (free, no limit).

Paid add-ons (not needed): remove the "Powered by tawk.to" badge ($29/month),
AI Assist bot (from $29/month), Voice / phone numbers.

## Content-Security-Policy

`next.config.ts` allows `*.tawk.to`, `cdn.jsdelivr.net`, `tawk.link`,
`fonts.googleapis.com`, `fonts.gstatic.com` and `s3.amazonaws.com` (file
previews). If the widget looks broken in production, check the browser console
for CSP errors and add the blocked host there. `CSP_REPORT_ONLY=true` logs
instead of blocking while you check.
