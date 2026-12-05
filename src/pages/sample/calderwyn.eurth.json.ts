/**
 * The sample nation behind "Try Calderwyn" (SEAL-04): Calderwyn from @eurth/profile, cut down
 * to what Seal reads (its names, its flag and its arms), written as a file at build time and
 * fetched only when someone asks for it. A section's link is kept only if the tool it points to
 * has launched, so the site never mentions a tool whose door is still closed.
 */
import calderwyn from '@eurth/profile/examples/calderwyn.eurth.json';
import { unlaunchedTools } from '@eurth/style/build';

export const prerender = true;

const KEEP = ['meta', 'identity', 'flag', 'arms'] as const;

export function sample(): Record<string, unknown> {
  const closed = unlaunchedTools().map((tool) => new URL(tool.url).host);
  const out: Record<string, unknown> = {};
  for (const key of KEEP) {
    const section = { ...(calderwyn as Record<string, Record<string, unknown>>)[key] };
    const link = typeof section.link === 'string' ? section.link : '';
    if (link && closed.some((host) => new URL(link).host === host)) delete section.link;
    out[key] = section;
  }
  return out;
}

export function GET(): Response {
  return new Response(JSON.stringify(sample()), { headers: { 'Content-Type': 'application/json' } });
}
