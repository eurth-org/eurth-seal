/**
 * Seal and the nation profile. Seal reads `meta`, `identity`, `arms` and `flag`, and writes its
 * own section, `seal`, and nothing else. Every other section, known or not, stays exactly as it
 * was.
 *
 * The `seal` section (fields agreed with Stijn on 29 November 2026): link, summary, updated, svg,
 * kind, shape, rims, legend, device, wax and seed, in @eurth/profile since 1.1.0. The link is
 * what brings a seal back for editing; the other fields are for tools that only want to read
 * about it.
 */
import { createProfile, getSection, setSection, svgDataUrl, type EurthProfile } from '@eurth/profile';
import { sealFromLink } from './link';
import { cleanSeal, type Seal } from './model';
import type { ProfileArt } from './render';

export const SECTION = 'seal' as const;

/** The `seal` section, as @eurth/profile types it. */
export type SealSection = NonNullable<EurthProfile['seal']>;
type SealDevice = NonNullable<SealSection['device']>;

type Loose = Record<string, unknown>;

const section = (profile: EurthProfile | null | undefined): Loose | undefined => {
  const value: unknown = getSection(profile, SECTION);
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Loose) : undefined;
};

/** The nation's name, from the profile. */
export function nationOf(profile: EurthProfile | null | undefined): string {
  const name = profile?.meta?.nation;
  return typeof name === 'string' ? name.trim() : '';
}

/**
 * How the nation's name goes into a legend: its official name if it has one ("the Republic of
 * Vantmoor"), its common name otherwise.
 */
export function legendName(profile: EurthProfile | null | undefined): string {
  const identity = getSection(profile, 'identity') as Loose | undefined;
  const official = typeof identity?.officialName === 'string' ? identity.officialName.trim() : '';
  if (official) return /^the\s/i.test(official) || !/\sof\s/i.test(official) ? official : `the ${official}`;
  const common = typeof identity?.commonName === 'string' ? identity.commonName.trim() : '';
  return common || nationOf(profile);
}

/** The arms and flag a profile carries, as addresses for an <image>: never as markup. */
export function profileArt(profile: EurthProfile | null | undefined): ProfileArt {
  const arms = getSection(profile, 'arms') as Loose | undefined;
  const flag = getSection(profile, 'flag') as Loose | undefined;
  const ratio = typeof flag?.ratio === 'string' ? /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(flag.ratio) : null;
  const flagRatio = ratio ? Number(ratio[2]) / Number(ratio[1]) : undefined;
  return {
    arms: svgDataUrl(typeof arms?.svg === 'string' ? arms.svg : '') || undefined,
    flag: svgDataUrl(typeof flag?.svg === 'string' ? flag.svg : '') || undefined,
    flagRatio: flagRatio && Number.isFinite(flagRatio) ? flagRatio : undefined,
  };
}

/**
 * The seal a loaded profile brings: its own seal section if it has one (from the link, or from
 * the fields if the link can't be read); otherwise the current seal with the legend starting
 * as "SEAL OF" and the nation's name, and the arms in the middle if the profile has any.
 */
export function sealFromProfile(profile: EurthProfile, current: Seal): { seal: Seal; fromSection: boolean } {
  const own = section(profile);
  if (own) {
    const fromLink = typeof own.link === 'string' ? sealFromLink(own.link) : null;
    if (fromLink) return { seal: fromLink, fromSection: true };
    const device = (typeof own.device === 'object' && own.device !== null ? own.device : {}) as Loose;
    return {
      seal: cleanSeal({
        ...current,
        kind: own.kind,
        shape: own.shape,
        rims: own.rims,
        legend: own.legend,
        device: device.type,
        letters: device.letters,
        charge: device.charge,
        wax: own.wax,
        ink: own.wax,
        seed: own.seed,
      }),
      fromSection: true,
    };
  }
  const name = legendName(profile);
  const art = profileArt(profile);
  return {
    seal: cleanSeal({
      ...current,
      legend: name ? `Seal of ${name}` : current.legend,
      device: art.arms ? 'arms' : current.device,
    }),
    fromSection: false,
  };
}

/** The section Seal writes. */
export function sealSection(seal: Seal, link: string, svg: string, summary: string): SealSection {
  const device: SealDevice = { type: seal.device };
  if (seal.device === 'monogram') device.letters = seal.letters;
  if (seal.device === 'charge') device.charge = seal.charge;
  const colour = seal.kind === 'stamp' ? seal.ink : seal.kind === 'name' ? 'paste' : seal.wax;
  return {
    link,
    summary: summary.length > 600 ? `${summary.slice(0, 599)}…` : summary,
    svg,
    kind: seal.kind,
    shape: seal.kind === 'name' ? 'square' : seal.shape,
    rims: [...seal.rims],
    legend: seal.kind === 'name' ? seal.chars : seal.legend,
    device,
    wax: colour,
    seed: seal.seed,
  };
}

/**
 * The profile with this seal written into its `seal` section: a new profile, or the loaded one
 * with every other section left exactly as it was.
 */
export function withSeal(profile: EurthProfile | null, nation: string, data: SealSection, now?: Date): EurthProfile {
  const base = profile ?? createProfile(nation || 'Nation');
  // Spread the old section first, to keep fields a newer Seal may have added.
  const merged: SealSection = { ...(section(base) ?? {}), ...data };
  return setSection(base, SECTION, merged, now ? { now } : {});
}
