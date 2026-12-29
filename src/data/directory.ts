export type CategoryId =
  | 'Movies & Shows'
  | 'Anime'
  | 'Live TV & Sports'
  | 'Paid Services'
  | 'Apps'
  | 'Free Games'
  | 'Music';

export type RegionId =
  | 'United States'
  | 'India'
  | 'Russia'
  | 'Germany'
  | 'France'
  | 'Brazil'
  | 'Japan'
  | 'South Korea'
  | 'Spain'
  | 'Italy'
  | 'Poland'
  | 'Netherlands'
  | 'Portugal'
  | 'Finland'
  | 'Egypt'
  | 'Kurdistan';

export type AccessModel = 'Free' | 'Paid' | 'App / Tool';

export interface DirectorySite {
  id: string;
  name: string;
  url: string;
  category: CategoryId;
  region: RegionId;
  regions?: RegionId[];
  access: AccessModel;
  description: string;
  language: string;
  logoUrl?: string;
  server?: string;
}

export const CATEGORIES: CategoryId[] = [
  'Movies & Shows',
  'Anime',
  'Live TV & Sports',
  'Paid Services',
  'Apps',
  'Free Games',
  'Music',
];

export const REGIONS: RegionId[] = [
  'United States',
  'India',
  'Russia',
  'Germany',
  'France',
  'Brazil',
  'Japan',
  'South Korea',
  'Spain',
  'Italy',
  'Poland',
  'Netherlands',
  'Portugal',
  'Finland',
  'Egypt',
  'Kurdistan',
];

export const REGION_CODES: Record<RegionId, string> = {
  'United States': 'USA',
  India: 'IND',
  Russia: 'RUS',
  Germany: 'DEU',
  France: 'FRA',
  Brazil: 'BRA',
  Japan: 'JPN',
  'South Korea': 'KOR',
  Spain: 'ESP',
  Italy: 'ITA',
  Poland: 'POL',
  Netherlands: 'NLD',
  Portugal: 'PRT',
  Finland: 'FIN',
  Egypt: 'EGY',
  Kurdistan: 'KRD',
};

export const ACCESS_MODELS: AccessModel[] = ['Free', 'Paid', 'App / Tool'];

export const X_PROFILE_URL = 'https://x.com/_Nachindhaa';
export const X_FOLLOW_INTENT_URL = 'https://x.com/intent/follow?screen_name=_Nachindhaa';
export const X_HANDLE = '@_Nachindhaa';
export { INITIAL_SITES } from './initialSites';

export function siteMatchesRegion(site: DirectorySite, region: RegionId): boolean {
  if (site.region === region) return true;
  return Array.isArray(site.regions) && site.regions.includes(region);
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeUrlKey(rawUrl: string): string {
  try {
    const parsed = new URL(
      rawUrl.trim().startsWith('http') ? rawUrl.trim() : `https://${rawUrl.trim()}`,
    );
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    const path = parsed.pathname.replace(/\/+$/, '').toLowerCase();
    return `${host}${path}`;
  } catch {
    return rawUrl.trim().toLowerCase();
  }
}

export function extractDomain(rawUrl: string): string {
  try {
    const parsed = new URL(
      rawUrl.trim().startsWith('http') ? rawUrl.trim() : `https://${rawUrl.trim()}`,
    );
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}

export function deduplicateSites(sites: DirectorySite[]): DirectorySite[] {
  const seen = new Set<string>();
  const unique: DirectorySite[] = [];
  for (const site of sites) {
    if (!isSafeHttpUrl(site.url)) continue;
    const key = normalizeUrlKey(site.url);
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(site);
    }
  }
  return unique;
}
