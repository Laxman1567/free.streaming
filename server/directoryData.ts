export type CategoryId =
  | 'Movies & Shows'
  | 'Anime'
  | 'Manga'
  | 'Live TV & Sports'
  | 'Paid Services'
  | 'Apps';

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
}

export const CATEGORIES: CategoryId[] = [
  'Movies & Shows',
  'Anime',
  'Manga',
  'Live TV & Sports',
  'Paid Services',
  'Apps',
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

export const ACCESS_MODELS: AccessModel[] = ['Free', 'Paid', 'App / Tool'];

export const X_TARGET_USERNAME = '_Nachindhaa';
export const X_HANDLE = '@_Nachindhaa';
export const X_PROFILE_URL = 'https://x.com/_Nachindhaa';

const GLOBAL_EURO_MULTI: RegionId[] = [
  'Netherlands',
  'Portugal',
  'Finland',
];

type CompactSiteTuple = [
  name: string,
  url: string,
  region: RegionId,
  extraRegions?: RegionId[],
];

function buildCategorySites(
  category: CategoryId,
  access: AccessModel,
  prefix: string,
  items: CompactSiteTuple[],
): DirectorySite[] {
  return items.map(([name, url, region, extraRegions], idx) => ({
    id: `${prefix}-${idx + 1}`,
    name,
    url,
    category,
    region,
    regions: extraRegions ? Array.from(new Set([region, ...extraRegions])) : [region],
    access,
    language: region,
    description: `${category} · ${region}`,
  }));
}

const MOVIES_AND_SHOWS: CompactSiteTuple[] = [
  ['1Shows', 'https://www.1shows.org/', 'United States', GLOBAL_EURO_MULTI],
  ['1Waves', 'https://www.1waves.gd/', 'United States', GLOBAL_EURO_MULTI],
  ['1Flow', 'https://www.1flow.st/', 'United States', GLOBAL_EURO_MULTI],
  ['1Tube', 'https://www.1tube.org/', 'United States', GLOBAL_EURO_MULTI],
  ['ShuttleTV', 'https://shuttletv.su/', 'United States'],
  ['MeowTV', 'https://meowtv.ru/', 'United States', ['Russia']],
  ['Cinelite', 'https://cinelite.st/', 'United States'],
  ['rivo', 'https://rivo.st/', 'United States'],
  ['RiveStream', 'https://www.rivestream.app/', 'United States', GLOBAL_EURO_MULTI],
  ['FlickyStream', 'https://flickystream.mov/', 'United States'],
  ['CinemaBZ', 'https://cinema.army/', 'United States'],
  ['primeflix', 'https://primeflix.to/', 'United States'],
  ['Nepu', 'https://nepu.cc/', 'United States'],
  ['flixgaze', 'https://www.flixgaze.com/', 'United States'],
  ['Movy', 'https://www.movy.sx/', 'United States'],
  ['Cinejoy', 'https://cinejoy.pk/', 'India', ['United States']],
  ['HollyMovieHD', 'https://hollymoviehd.cc/', 'United States'],
  ['LeMovie', 'https://lemovie.site/', 'United States'],
  ['onlyflix', 'https://onlyflix.to/', 'United States'],
  ['bingr', 'https://bingr.st/', 'United States'],
  ['popcornmovies', 'https://popcornmovies.st/', 'United States'],
  ['lookmovie2', 'https://www.lookmovie2.to/', 'United States', GLOBAL_EURO_MULTI],
  ['Dulo', 'https://dulo.mov/', 'United States'],
  ['StreamingUnity', 'https://streamingunity.day/', 'Italy'],
  ['netplayz', 'https://netplayz.top/', 'United States'],
  ['atlantic', 'https://atlantic.bz/', 'United States'],
  ['PRMOVIES', 'https://prmovies.farm/', 'India'],
  ['Desicinemas', 'https://www.desicinemas.pk/', 'India'],
  ['Movies Bazar', 'https://www.moviesbazar.su/', 'India'],
  ['Bollyflix', 'https://new1.bollyflix.tours/', 'India'],
  ['NETNINJA', 'https://netnaija.film/', 'United States'],
  ['moviewala', 'https://moviewala.tv/', 'India'],
  ['MovieRulz', 'https://5movierulz.training/', 'India'],
  ['Vegamovies', 'https://vegamovies.market/lander', 'India'],
  ['Vegamovies (Alt)', 'https://1vegamovies.baby/', 'India'],
  ['HINDILINKS4U', 'https://hindilinks4u.cafe/', 'India'],
  ['Multi movies', 'https://multimovies.wtf/', 'India'],
  ['KMMovies', 'https://kmmovies.quest/', 'India'],
  ['HDHub4u', 'https://hdhub4u.hot/', 'India'],
  ['hdhub4u (Alt)', 'https://new17.hdhub4u.cl/', 'India'],
  ['FilmyFly', 'https://filmyfly.info/', 'India'],
  ['movies4u', 'https://movies4u.kg/', 'India'],
  ['moviesmod', 'https://moviesmod.free/', 'India'],
  ['world4u', 'https://world4ufree.men/', 'India'],
  ['netmirror', 'https://net11.cc/', 'United States', ['India']],
  ['Alooytv', 'https://fitnur.net/', 'Egypt'],
  ['TheNextplanet', 'https://thenextplanet.surf/', 'United States'],
  ['yupflix', 'https://yupflix.com/', 'United States'],
  ['1tamilblasters', 'https://1tamilblasters.shop/', 'India'],
  ['cinephile', 'https://cinephile.live/', 'United States'],
  ['REZKA', 'https://rezka.ag/', 'Russia'],
  ['Kinogo', 'https://kinogo.fit/', 'Russia'],
  ['Moflix', 'https://moflix-stream.xyz/', 'Germany'],
  ['S.to', 'https://serienstream.to/', 'Germany'],
  ['filmo.to', 'https://filmo.to/', 'Germany'],
  ['Netzkino', 'https://www.netzkino.de/', 'Germany'],
  ['StreamKiste', 'https://streamkiste.taxi/', 'Germany'],
  ['ZDF', 'https://www.zdf.de/', 'Germany'],
  ['ARD Media', 'https://www.ardmediathek.de/', 'Germany'],
  ['FilmPalast', 'https://filmpalast.to/', 'Germany'],
  ['Kinox/Kinoz', 'https://kinoz.to/', 'Germany'],
  ['BurningSeries', 'https://burningseries.ac/', 'Germany'],
  ['streamcloud', 'https://streamcloud.date/', 'Germany'],
  ['hdfilme', 'https://hd-filme.today/', 'Germany'],
  ['tv5mondeplus', 'https://www.tv5mondeplus.com/', 'France'],
  ['yablom', 'https://yablom.com/', 'France'],
  ['movix', 'https://movix.cash/', 'France'],
  ['purstream', 'https://purstream.wiki/', 'France'],
  ['bowdtv', 'https://bowdtv.com/', 'France'],
  ['fexini', 'https://miaw.tv/', 'France'],
  ['TF1+', 'https://www.tf1.fr/', 'France'],
  ['flixium', 'https://flixium.top/', 'United States'],
  ['Fawesome', 'https://fawesome.tv/', 'United States'],
  ['deepcine', 'https://deepcine.tv/', 'Spain'],
  ['cinesouza', 'https://cinesouza.online/', 'Brazil'],
  ['Kiss KH', 'https://kisskh.do/', 'South Korea'],
  ['OnlyKDrama', 'https://onlykdrama.top/', 'South Korea'],
  ['Hidrama', 'https://doramasqueen.in/', 'South Korea', ['Spain']],
  ['goplay.su', 'https://goplay.su/', 'South Korea'],
  ['tvwiki', 'https://cokcok10.com/', 'South Korea'],
  ['pinoymovieshub', 'https://pinoymovieshub.win/', 'South Korea'],
  ['ivyflix', 'https://ivyflix.com/', 'United States'],
  ['pelisplus21', 'https://pelisplus21.lat/', 'Spain'],
  ['Inkapelis', 'https://inkapelis.cyou/', 'Spain'],
  ['SoloLatino', 'https://sololatino.net/', 'Spain'],
  ['GDriveLatino', 'https://gdrivelatinohd.org/', 'Spain'],
  ['Felixlatam', 'https://flixlatam.com/', 'Spain'],
  ['Cineblog01', 'https://cine-blog01.click/', 'Italy'],
  ['Altadefinizione', 'https://summerlandfestival.it/', 'Italy'],
  ['streamingcommunityz', 'https://streamingcommunityz.place/', 'Italy'],
  ['altadefinizionex', 'https://altadefinizionex.fit/', 'Italy'],
  ['Filman', 'https://filman.cc/', 'Poland'],
  ['CDA-HD', 'https://cda-hd.cc/', 'Poland'],
  ['Ekino', 'https://ekino.ws/', 'Poland'],
  ['Obejrzyj', 'https://obejrzyj.to/', 'Poland'],
  ['zaluknij', 'https://zaluknij.cc/', 'Poland'],
  ['bajeczki24', 'https://bajeczki24.pl/', 'Poland'],
  ['wareztuga', 'https://wareztuga.io/', 'Portugal'],
  ['EgyBest', 'https://egybest.la/', 'Egypt'],
  ['egydead', 'https://tv11.egydead.live/', 'Egypt'],
  ['akwam', 'https://akwam.ss/', 'Egypt'],
  ['arabic-toons', 'https://arabic-toons.com/', 'Egypt'],
  ['stardima-ir', 'https://stardima-ir.cartoon.com.im/', 'Egypt'],
  ['cartoony', 'https://cartoony.net/', 'Egypt'],
  ['carateen', 'https://carateen.tv/', 'Egypt'],
  ['TopCinema', 'https://topcineema.com/', 'Egypt'],
  ['WeCima', 'https://wecima.tips/', 'Egypt'],
  ['DramaCafe', 'https://ddramacafe-tv.icu/', 'Egypt'],
  ['movizlands', 'https://faselhd.movizlands.com/', 'Egypt'],
  ['Shahid4u', 'https://shaiid4u.net/', 'Egypt'],
  ['Kurdsubtitle', 'https://kurdsubtitle.net/', 'Kurdistan'],
  ['Kurdcinama', 'https://kurdcinama.com/', 'Kurdistan'],
  ['Kurdfilm', 'https://kurdfilm.krd/', 'Kurdistan'],
  ['Shafilm', 'https://shafilm.vip/', 'Kurdistan'],
  ['Beenar', 'https://beenar.net/', 'Kurdistan'],
];

const ANIME_SITES: CompactSiteTuple[] = [
  ['ReAnime', 'https://reanime.cz/', 'Russia', ['Poland']],
  ['animepahe', 'https://animepahe.pw/', 'United States', ['Japan', ...GLOBAL_EURO_MULTI]],
  ['Anikoto', 'https://anikototv.bz/', 'United States', ['Japan']],
  ['Enma', 'https://www.enma.lol', 'United States', ['Japan']],
  ['Miruro', 'https://www.miruro.to', 'United States', ['Japan']],
  ['anipm', 'https://ani.pm/', 'United States', ['Japan']],
  ['anidream', 'https://anidream.to/', 'United States', ['Japan']],
  ['gotaku', 'https://gotaku.to/', 'United States', ['Japan']],
  ['AnimeNexus', 'https://anime.nexus/', 'United States', ['Japan']],
  ['Anikage', 'https://anikage.cc/home', 'United States', ['Japan']],
  ['AniDap', 'https://anidap.lol/', 'United States', ['Japan']],
  ['jjba', 'https://jjba.lol/', 'United States', ['Japan']],
  ['Aniflix', 'https://aniflix.uno/', 'United States', ['Japan']],
  ['Animex', 'https://animex.one/home', 'United States', ['Japan']],
  ['Anistream', 'https://anistream.one', 'United States', ['Japan']],
  ['KickAssAnime', 'https://kaa.lt/', 'United States', ['Japan']],
  ['AniClover', 'https://aniclover.cc/', 'United States', ['Japan']],
  ['Justanime', 'https://justanime.to/', 'United States', ['Japan']],
  ['AniWave', 'https://aniwave.ms/', 'United States', ['Japan']],
  ['Animeheaven', 'https://animeheaven.me/', 'United States', ['Japan']],
  ['Anitaku', 'https://anitaku.io/', 'United States', ['Japan']],
  ['Lunar', 'https://lunarx.to/', 'United States', ['Japan']],
  ['FAnime', 'https://fanime.tv/', 'United States', ['Japan']],
  ['Kartoonsme', 'https://kartoons.to/', 'United States'],
  ['AG48 ANIME', 'https://ag48anime.fun/', 'India'],
  ['WatchAnimeWorld', 'https://watchanimeworld.one/', 'India'],
  ['AnimeJoker', 'https://animejoker.com/', 'India'],
  ['blakiteanime', 'https://subdubanime.site/', 'India'],
  ['Anime4u', 'https://anime4u.site/', 'India'],
  ['AnimeDrive', 'https://animedrive.in/', 'India'],
  ['HindiAnimeZone', 'https://hindianimeszone.com/', 'India'],
  ['ToonWorld4All', 'https://toonworld4all.me/', 'India'],
  ['DesiDubAnime', 'https://desidubanime.me/', 'India'],
  ['Anime Lok', 'https://animelok.cc/', 'India'],
  ['Anime Salt', 'https://animesalt.cx/', 'India'],
  ['RARE TOONS INDIA', 'https://rareanimes.foo/', 'India'],
  ['AnimeSogo', 'https://animesogo.to/', 'United States'],
  ['Aniworld', 'https://aniworld.to/', 'Germany'],
  ['VoirAnime', 'https://voiranime.cx/', 'France'],
  ['VostFree', 'https://vostfree.ws/', 'France'],
  ['Sekai', 'https://sekai.one/', 'France'],
  ['MugiwaraNoStreaming', 'https://mugiwara-no-streaming.com/', 'France'],
  ['Anime Sama', 'https://anime-sama.to/', 'France'],
  ['meusanimes', 'https://meusanimes.blog/', 'Brazil'],
  ['animeav', 'https://animeav1.com/', 'Spain'],
  ['animeytx', 'https://wwv.veranimes.net/', 'Spain'],
  ['jkanime', 'https://jkanime.net/', 'Spain'],
  ['veranimeonline', 'https://veranimeonline.co/', 'Spain'],
  ['animeflv', 'https://vww.animeflv.one/', 'Spain'],
  ['animeunity', 'https://animeunity.co/', 'Italy'],
  ['animesaturn', 'https://animesaturn.net/', 'Italy'],
  ['Oglądaj Anime', 'https://ogladajanime.pl/', 'Poland'],
  ['docchi', 'https://docchi.pl/', 'Poland'],
  ['Shinden', 'https://shinden.pl/', 'Poland'],
  ['NaszeAnime', 'https://naszeanime.pl/', 'Poland'],
  ['spacepowerfan', 'https://spacepowerfan.com/', 'Egypt'],
  ['animezid', 'https://animezid.org/', 'Egypt'],
];

const MANGA_SITES: CompactSiteTuple[] = [
  ['MangaBall', 'https://mangaball.net/', 'United States', GLOBAL_EURO_MULTI],
  ['Atsu', 'https://atsu.moe/', 'United States'],
  ['Onisaga', 'https://onisaga.com/', 'United States'],
  ['Kagane', 'https://kagane.org/', 'United States'],
  ['AquaManga', 'https://aquareader.org/', 'United States'],
  ['Comick', 'https://comick.dev/', 'United States', ['Japan', 'South Korea']],
  ['Comix', 'https://comix.to/', 'United States'],
  ['MangaDot', 'https://mangadot.net/', 'United States'],
  ['MangaBuddy', 'https://mangabuddy1.co.uk/', 'United States'],
  ['Qtoon', 'https://qtoon.org/', 'United States', ['South Korea']],
  ['SpecterScans', 'https://specterscans.com/', 'United States'],
  ['Mangago', 'https://mangago.me/', 'United States'],
  ['MangaFire', 'https://mangafire.to/home', 'United States', GLOBAL_EURO_MULTI],
  ['AllManga', 'https://allmanga.to/', 'United States'],
  ['MangaKakalot', 'https://www.mangagoku.com/', 'United States'],
  ['AsuraComic', 'https://asurascans.com/', 'United States', ['South Korea']],
  ['batcave', 'https://batcave.biz/', 'United States'],
  ['ReadComicOnline', 'https://readcomicsonline.ru/', 'Russia', ['United States']],
  ['MangaHub', 'https://mangahub.io/', 'United States'],
  ['WeebCentral', 'https://weebcentral.com/', 'United States'],
  ['MangaKatana', 'https://mangakatana.com/', 'United States'],
  ['AnimeZ', 'https://mgread.io/', 'United States'],
  ['Mangaxo', 'https://mangaxo.com/home', 'United States'],
  ['King of Shojo', 'https://kingofshojo.com', 'United States'],
  ['natomanga', 'https://saiyanmanga.com/', 'United States'],
  ['Toomics', 'https://toomics.com/', 'South Korea'],
  ['Sushiscan', 'https://sushiscan.net/', 'France'],
  ['fujiscans', 'https://fuji-scan.com/', 'France'],
  ['Manga Scantrad', 'https://manga-scantrad.io/', 'France'],
  ['Manga Origines', 'https://mangas-origines.fr/', 'France'],
  ['PhenixScans', 'https://phoenixscans.com/', 'France'],
  ['Lelmanga', 'https://lelmanga.com/', 'France'],
  ['mangalivre', 'https://mangalivre.blog/', 'Brazil'],
  ['MangaVault', 'https://mangavault.lat/', 'Spain'],
  ['mangaworldmx', 'https://mangaworld.me/', 'Spain'],
];

const LIVE_TV_AND_SPORTS: CompactSiteTuple[] = [
  ['DaddyLive', 'https://thedaddy.li/', 'United States', GLOBAL_EURO_MULTI],
  ['DAMITV', 'https://ondemand.st/', 'United States', GLOBAL_EURO_MULTI],
  ['Streamed.PK', 'https://streamed.pk/', 'United States', GLOBAL_EURO_MULTI],
  ['Sport+', 'https://en97.sportplus.watch/', 'United States', GLOBAL_EURO_MULTI],
  ['TheTvApp', 'https://thetvapp.plus/', 'United States'],
  ['NTVStream', 'https://ntv.cx', 'United States'],
  ['PublicIPTV', 'https://publiciptv.com/', 'United States', GLOBAL_EURO_MULTI],
  ['StreamEast', 'https://streamking.cx/', 'United States'],
  ['iStreamEast', 'https://streameast.cool/', 'United States'],
  ['SportSurge', 'https://v2.sportsurge.net/', 'United States'],
  ['TV Garden', 'https://famelack.com/', 'United States', GLOBAL_EURO_MULTI],
  ['Sportsbite', 'https://sportsbite.org/', 'United States'],
  ['Stmify', 'https://stmify.com/', 'United States'],
  ['ppv.to', 'https://ppv.st/', 'United States'],
  ['goalzen', 'https://www.goalzen.site/', 'United States'],
  ['fifstream1', 'https://fifstream1.gt.tc/', 'United States'],
  ['freetvgarden', 'https://freetvgarden.com/', 'United States', GLOBAL_EURO_MULTI],
  ['Taranga Plus', 'https://tarangplus.in/', 'India'],
  ['Sportschau', 'https://www.sportschau.de/', 'Germany'],
  ['3Sat', 'https://www.3sat.de/', 'Germany'],
  ['VIPBox', 'https://vipbox1.com/', 'United States', GLOBAL_EURO_MULTI],
  ['Arte TV', 'https://www.arte.tv/', 'France', ['Germany']],
  ['minhatela', 'https://minhatela.xyz/', 'Brazil'],
  ['U-NEXT Japan', 'https://video.unext.jp/', 'Japan'],
  ['FutbolLibre', 'https://futbollibrehoy.org/', 'Spain'],
  ['RojaDirecta', 'https://rojadirectastream.com/', 'Spain'],
  ['DAZN', 'https://www.dazn.com/', 'United States', ['Germany', 'Italy', 'Japan', 'Spain', ...GLOBAL_EURO_MULTI]],
  ['TV.Eddit.Me', 'https://tv.eddit.me/', 'United States'],
  ['FreeStream-live1h', 'https://freestreams-live1k.pk/', 'United States'],
  ['ESPN NL', 'https://www.espn.nl/', 'Netherlands'],
  ['Viaplay', 'https://viaplay.fi/', 'Finland', ['Netherlands']],
  ['ArabicTV Watch', 'https://arabictvwatch.tv/', 'Egypt'],
  ['beIN SPORTS', 'https://www.beinsports.com/', 'Egypt', ['France', 'United States']],
];

const PAID_SERVICES: CompactSiteTuple[] = [
  ['Disney+', 'https://www.disneyplus.com/identity/login/', 'United States', GLOBAL_EURO_MULTI],
  ['Shudder', 'https://watch.shudder.com/', 'United States'],
  ['Hulu', 'https://auth.hulu.com/web/login/', 'United States'],
  ['Netflix', 'https://www.netflix.com/', 'United States', GLOBAL_EURO_MULTI],
  ['Viki', 'https://www.viki.com/', 'South Korea', ['United States']],
  ['MAX', 'https://www.hbomax.com/', 'United States', GLOBAL_EURO_MULTI],
  ['Apple TV+', 'https://tv.apple.com/', 'United States', GLOBAL_EURO_MULTI],
  ['Amazon Prime', 'https://www.amazon.com/gp/video/collection/IncludedwithPrime', 'United States', GLOBAL_EURO_MULTI],
  ['Paramount+', 'https://www.paramountplus.com/account/signin/', 'United States'],
  ['Crunchyroll', 'https://sso.crunchyroll.com/', 'United States', ['Japan', ...GLOBAL_EURO_MULTI]],
  ['MGM+', 'https://www.mgmplus.com/', 'United States'],
  ['Peacock', 'https://www.peacocktv.com/start', 'United States'],
  ['AMC+', 'https://www.amcplus.com/login', 'United States'],
  ['JioHotstar', 'https://www.hotstar.com/', 'India'],
  ['YuppTV', 'https://www.yupptv.com/', 'India'],
  ['AhaVideo', 'https://www.aha.video/', 'India'],
  ['Sky Deutschland', 'https://www.sky.de/', 'Germany'],
];

const APP_SITES: CompactSiteTuple[] = [
  ['VyseTV', 'https://vysetv.cc/', 'United States'],
  ['BeeTV', 'https://beetvs.com.co/', 'United States'],
  ['HDO Box', 'https://hdobox.net/', 'United States'],
  ['MovieBox', 'https://www.moviesbox.com.co/home/', 'United States'],
  ['NetMirror', 'https://netmirror.gg/2/en', 'India', ['United States']],
  ['PikaShow', 'https://pikashowtv.in/', 'India'],
  ['PlayFy', 'https://playfy.live/', 'United States'],
  ['MobiFlix', 'https://mobiflix.net/', 'United States'],
  ['YouCine', 'https://down-master-speed.xyz/', 'Brazil'],
  ['Star Sports (UvoTV)', 'https://uvotv.com/', 'United States'],
  ['AniVortex', 'https://anivortex.in/', 'India'],
  ['Mihon', 'https://mihon.app/', 'United States', GLOBAL_EURO_MULTI],
  ['TVING', 'https://www.tving.com/', 'South Korea'],
  ['FlowFlix', 'https://flowflix.vercel.app/', 'United States'],
  ['PureVideo', 'https://majusss.github.io/', 'United States'],
  ['FasselHD', 'https://fasselhd.com/', 'Egypt'],
];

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

const DEFAULT_SITES: DirectorySite[] = deduplicateSites([
  ...buildCategorySites('Movies & Shows', 'Free', 'mov', MOVIES_AND_SHOWS),
  ...buildCategorySites('Anime', 'Free', 'ani', ANIME_SITES),
  ...buildCategorySites('Manga', 'Free', 'mng', MANGA_SITES),
  ...buildCategorySites('Live TV & Sports', 'Free', 'ltv', LIVE_TV_AND_SPORTS),
  ...buildCategorySites('Paid Services', 'Paid', 'paid', PAID_SERVICES),
  ...buildCategorySites('Apps', 'App / Tool', 'app', APP_SITES),
]);

const globalDataStore = globalThis as typeof globalThis & {
  __directorySites?: DirectorySite[];
};

export function getDirectorySites(): DirectorySite[] {
  if (!globalDataStore.__directorySites) {
    globalDataStore.__directorySites = DEFAULT_SITES.map((s) => ({ ...s }));
  }
  return globalDataStore.__directorySites;
}

export function setDirectorySites(sites: DirectorySite[]): DirectorySite[] {
  const clean = deduplicateSites(sites);
  globalDataStore.__directorySites = clean;
  return clean;
}

export function resetDirectorySites(): DirectorySite[] {
  globalDataStore.__directorySites = DEFAULT_SITES.map((s) => ({ ...s }));
  return globalDataStore.__directorySites;
}

export function getDirectorySummary(): {
  totalUniqueSites: number;
  categoryCount: number;
  regionCount: number;
} {
  return {
    totalUniqueSites: getDirectorySites().length,
    categoryCount: CATEGORIES.length,
    regionCount: REGIONS.length,
  };
}
