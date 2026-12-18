export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || 'https://sahilcodex.vercel.app'
).origin;

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
