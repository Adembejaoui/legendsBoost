import Script from "next/script";
import { CONSENT_KEY } from "@/lib/analytics/consent";

/** Google Tag Manager container for legendsboost.com (GA4 and Clarity are set up inside it). */
export const GTM_ID = "GTM-MM72PH88";

/**
 * Loads Google Tag Manager once per page, in every language. Consent Mode v2
 * defaults come first: everything "denied" until the visitor accepts in the
 * cookie banner (a stored "granted" from an earlier visit applies at once).
 * Only on the live site (production build), so local testing does not count
 * as visits; NEXT_PUBLIC_GTM_DEV=1 turns it on in development.
 */
export function GoogleTagManager() {
  if (process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_GTM_DEV !== "1") return null;
  const init = `
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
var c=null;try{c=localStorage.getItem(${JSON.stringify(CONSENT_KEY)});}catch(e){}
var g=c==='granted'?'granted':'denied';
gtag('consent','default',{analytics_storage:g,ad_storage:g,ad_user_data:g,ad_personalization:g,functionality_storage:'granted',security_storage:'granted',wait_for_update:500});
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(GTM_ID)});
`;
  return <Script id="gtm" strategy="afterInteractive">{init}</Script>;
}
