export const SITE = {
  name: "RadiusFiber",
  url: "https://radiusfiber.com",
  title: "RadiusFiber — OSS/BSS for Modern Internet Service Providers",
  description:
    "RadiusFiber connects customer management, RADIUS, network operations, billing and field operations in one workspace built for modern ISPs.",
  // Demo-request inbox, approved by the owner on 2026-10-21. Delivery is being confirmed by the
  // owner separately; until then, do not report demo requests as delivered.
  // Set to null to close requests (the contact page then shows a "not open yet" notice).
  salesEmail: "hello@radiusfiber.com" as string | null,
  appUrl: "https://app.radiusfiber.com",
  // Show "Sign in" links only once the app is publicly reachable over HTTPS.
  showAppSignIn: false,
  ogImage: "/social/radiusfiber-og.png",
  // Official social profiles (owner, 2026-12-07): footer links and schema.org sameAs.
  social: [
    { name: "LinkedIn", icon: "linkedin", url: "https://www.linkedin.com/company/radiusfiber" },
    { name: "Instagram", icon: "instagram", url: "https://www.instagram.com/radiusfiber" },
  ],
  // Privacy notice and terms stay marked as drafts (banner, noindex, out of the sitemap)
  // until the owner supplies the missing facts and approves the text.
  policiesApproved: false,
} as const;
