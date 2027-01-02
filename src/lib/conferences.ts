import fs from 'node:fs';
import path from 'node:path';
import type {
  CompleteTrackPoint,
  ConferenceDetailPayload,
  PartialEventSummary,
  RawConfData,
  RawConference,
  SearchIndexItem,
  SubmissionTrend,
  TrackStats,
  YearlyEvent,
} from './types';

export const SITE_URL = 'https://csconfstats.xoveexu.com';
export const SITE_NAME = 'CS Conf Stats';
export const DEFAULT_CONFERENCE = 'AAAI';

export const DISCIPLINE_FULL_NAMES: Record<string, string> = {
  'AI & ML': 'Artificial Intelligence & Machine Learning',
  Arch: 'Computer Architecture',
  CV: 'Computer Vision',
  Cryptology: 'Cryptology',
  DB: 'Databases',
  DM: 'Data Mining',
  EDA: 'Electronic Design Automation',
  EmbSys: 'Embedded Systems',
  FMV: 'Formal Methods & Verification',
  Graphics: 'Computer Graphics',
  HCI: 'Human-Computer Interaction',
  HPC: 'High-Performance Computing',
  IR: 'Information Retrieval',
  Interdisc: 'Interdisciplinary & Bioinformatics',
  Metrics: 'Measurement & Performance',
  Mobile: 'Mobile Computing',
  Multimedia: 'Multimedia',
  NLP: 'Natural Language Processing',
  Network: 'Computer Networks',
  OS: 'Operating Systems',
  PL: 'Programming Languages',
  RTS: 'Real-Time Systems',
  Robotics: 'Robotics',
  Security: 'Security & Privacy',
  Software: 'Software Engineering',
  Theory: 'Theoretical Computer Science',
  VIS: 'Visualization & VR',
  Web: 'Web & Social Media',
};

export const FOUNDING_YEARS: Record<string, number> = {
  AAAI: 1980,
  ACL: 1963,
  'ACM MM': 1993,
  AISTATS: 1985,
  ASE: 1986,
  Asiacrypt: 1990,
  ASPLOS: 1982,
  ATC: 1983,
  CASES: 1998,
  CAV: 1989,
  CCC: 1986,
  CCS: 1993,
  CHI: 1982,
  CIKM: 1992,
  'CODES-ISSS': 2003,
  COLT: 1988,
  Crypto: 1981,
  CSCW: 1986,
  CVPR: 1983,
  DAC: 1964,
  ECCV: 1990,
  ECIR: 1978,
  ECOOP: 1987,
  ECRTS: 1989,
  EMNLP: 1996,
  EMSOFT: 2001,
  Eurocrypt: 1982,
  Eurographics: 1980,
  EuroSys: 2006,
  EuroVis: 1999,
  FAST: 2002,
  FM: 1987,
  FOCS: 1960,
  FSE: 1993,
  HPCA: 1995,
  HPDC: 1992,
  ICALP: 1972,
  ICCAD: 1982,
  ICCV: 1987,
  ICDE: 1984,
  ICDM: 2001,
  ICFP: 1996,
  ICLR: 2013,
  ICME: 1994,
  ICML: 1980,
  ICMR: 2011,
  ICRA: 1984,
  ICS: 1987,
  ICSE: 1975,
  ICWSM: 2007,
  'IEEE S&P': 1980,
  IJCAI: 1969,
  IMC: 2001,
  INFOCOM: 1982,
  IPDPS: 1987,
  IROS: 1988,
  ISCA: 1973,
  ISMB: 1997,
  ISSTA: 1993,
  KDD: 1994,
  LICS: 1986,
  MICRO: 1968,
  MobiCom: 1995,
  MobiSys: 2003,
  NAACL: 2000,
  NDSS: 1993,
  NeurIPS: 1987,
  NSDI: 2004,
  OOPSLA: 1986,
  OSDI: 1994,
  PLDI: 1979,
  PODS: 1982,
  POPL: 1973,
  PPoPP: 1988,
  RECOMB: 1997,
  RSS: 2005,
  RTAS: 1995,
  RTSS: 1980,
  SC: 1988,
  SDM: 2001,
  SenSys: 2003,
  SIGCOMM: 1969,
  SIGGRAPH: 1974,
  'SIGGRAPH Asia': 2008,
  SIGIR: 1971,
  SIGMETRICS: 1973,
  SIGMOD: 1975,
  SIGSPATIAL: 1993,
  SODA: 1990,
  SOSP: 1965,
  STOC: 1969,
  TACAS: 1995,
  UAI: 1985,
  UbiComp: 1999,
  UIST: 1988,
  'USENIX Security': 1988,
  VIS: 1990,
  VLDB: 1975,
  VR: 1995,
  WSDM: 2008,
  WWW: 1994,
};

export function slugifySeries(series: string): string {
  return String(series)
    .trim()
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' ')
    .replace(/\+/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isKnownCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

export function isCompleteTrack(track?: TrackStats | null): track is { num_acc: number; num_sub: number; track_name?: string } {
  return Boolean(track && isKnownCount(track.num_acc) && isKnownCount(track.num_sub));
}

export function asArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item ?? '').trim()).filter(Boolean);
  }
  if (value === undefined || value === null || value === '') {
    return [];
  }
  return [String(value).trim()].filter(Boolean);
}

export function stripHtml(value: unknown): string {
  return String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function extractUrls(value: unknown): string[] {
  const values = asArray(value);
  const urls = new Set<string>();
  for (const item of values) {
    const hrefMatches = [...item.matchAll(/href=['"]([^'"]+)['"]/g)].map((m) => m[1]);
    const bareMatches = item.match(/https?:\/\/[^\s"'<>]+/g) || [];
    for (const url of [...hrefMatches, ...bareMatches]) {
      urls.add(url);
    }
  }
  return [...urls];
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'N/A';
  }
  return new Intl.NumberFormat('en-US').format(value);
}

// Round only when rendering or exporting. Rounding to two decimals first can change a one-decimal label.
export function acceptanceRatePercent(accepted: number, submitted: number): number {
  return (accepted / submitted) * 100;
}

export function formatRate(ratePercent: number | null | undefined, digits = 1): string {
  if (ratePercent === null || ratePercent === undefined || !Number.isFinite(ratePercent)) {
    return 'N/A';
  }
  return `${ratePercent.toFixed(digits)}%`;
}

export function formatTrackSummary(track?: TrackStats | null, emptyText = '—'): string {
  if (!track) return emptyText;
  if (isCompleteTrack(track)) {
    const rate = acceptanceRatePercent(track.num_acc, track.num_sub);
    return `${formatNumber(track.num_acc)} / ${formatNumber(track.num_sub)} (${formatRate(rate)})`;
  }
  if (isKnownCount(track.num_acc)) {
    return `${formatNumber(track.num_acc)} accepted`;
  }
  if (isKnownCount(track.num_sub)) {
    return `${formatNumber(track.num_sub)} submitted`;
  }
  return emptyText;
}

export function buildEditionTableRows(conference: ConferenceDetailPayload) {
  let noteCounter = 0;
  return conference.allEvents.map((ev, index) => {
    const complete = isCompleteTrack(ev.main_track);
    const rate = complete ? acceptanceRatePercent(ev.main_track!.num_acc!, ev.main_track!.num_sub!) : null;
    const noteText = ev.note ? stripHtml(ev.note) : '';
    const noteIndex = noteText ? ++noteCounter : null;
    return {
      ev,
      isLatest: index === 0,
      accText: isKnownCount(ev.main_track?.num_acc) ? formatNumber(ev.main_track!.num_acc) : '—',
      subText: isKnownCount(ev.main_track?.num_sub) ? formatNumber(ev.main_track!.num_sub) : '—',
      rateText: rate !== null ? `${rate.toFixed(1)}%` : null,
      secText: formatTrackSummary(ev.second_track, '—'),
      noteText,
      noteIndex,
    };
  });
}

export function displaySeriesName(series: string): string {
  return series === 'CODES-ISSS' ? 'CODES+ISSS' : series;
}

let cachedRawData: RawConfData | null = null;
let cachedDetails: ConferenceDetailPayload[] | null = null;
let cachedSlugMap: Map<string, string> | null = null;

export function getRawConfJsonPath(): string {
  return path.resolve(process.cwd(), 'data', 'conf.json');
}

export function loadRawConfData(): RawConfData {
  if (!cachedRawData) {
    const rawText = fs.readFileSync(getRawConfJsonPath(), 'utf8');
    cachedRawData = JSON.parse(rawText) as RawConfData;
  }
  return cachedRawData;
}

export function getRawConferences(): RawConference[] {
  return loadRawConfData()
    .conferences
    .filter((c) => c.series !== 'Template');
}

export function getSlugMap(): Map<string, string> {
  if (!cachedSlugMap) {
    const used = new Set<string>();
    const map = new Map<string, string>();
    for (const conf of getRawConferences()) {
      const baseSlug = slugifySeries(conf.series) || 'conference';
      let slug = baseSlug;
      let suffix = 2;
      while (used.has(slug)) {
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
      }
      used.add(slug);
      map.set(conf.series, slug);
    }
    cachedSlugMap = map;
  }
  return cachedSlugMap;
}

export function getLegacySlugs(conf: RawConference, canonicalSlug: string): string[] {
  const aliases = asArray(conf.metadata.aliases);
  return [...new Set(aliases.map(slugifySeries))].filter((slug) => slug && slug !== canonicalSlug);
}

function buildTrackPoints(events: YearlyEvent[], trackKey: 'main_track' | 'second_track'): CompleteTrackPoint[] {
  return events
    .filter((event) => isCompleteTrack(event[trackKey]))
    .map((event) => {
      const track = event[trackKey]!;
      const num_acc = track.num_acc!;
      const num_sub = track.num_sub!;
      return {
        year: event.year,
        ordinal: event.ordinal ?? '',
        num_acc,
        num_rej: num_sub - num_acc,
        num_sub,
        acc_rate: acceptanceRatePercent(num_acc, num_sub),
        location: event.location ?? '',
        note: event.note ?? '',
      };
    })
    .sort((a, b) => a.year - b.year);
}

function computeSubmissionTrend(events: YearlyEvent[]): SubmissionTrend | null {
  const recent = events
    .filter((event) => isKnownCount(event.main_track?.num_sub))
    .sort((a, b) => b.year - a.year)
    .slice(0, 5);

  if (recent.length < 2) {
    return null;
  }

  const latest = recent[0];
  const baseline = recent[recent.length - 1];
  const latestSubmissions = latest.main_track!.num_sub!;
  const baselineSubmissions = baseline.main_track!.num_sub!;
  const delta = latestSubmissions - baselineSubmissions;

  return {
    latestYear: latest.year,
    baselineYear: baseline.year,
    eventSpanCount: recent.length,
    latestSubmissions,
    baselineSubmissions,
    delta,
    percentChange: (delta / baselineSubmissions) * 100,
  };
}

export function getAllConferenceDetails(): ConferenceDetailPayload[] {
  if (cachedDetails) {
    return cachedDetails;
  }

  const slugMap = getSlugMap();
  const rawConfs = getRawConferences();

  cachedDetails = rawConfs
    .map((conf): ConferenceDetailPayload => {
      const slug = slugMap.get(conf.series)!;
      const allEvents = [...conf.yearly_data].sort((a, b) => b.year - a.year);
      const mainTrack = buildTrackPoints(allEvents, 'main_track');
      const secondTrack = conf.metadata.second_track_name
        ? buildTrackPoints(allEvents, 'second_track')
        : [];

      const mainDesc = [...mainTrack].sort((a, b) => b.year - a.year);
      const latestComplete = mainDesc[0] ?? null;
      const recentFive = mainDesc.slice(0, Math.min(5, mainDesc.length));
      const recentFiveAvgRate =
        recentFive.length > 0
          ? recentFive.reduce((sum, item) => sum + item.acc_rate, 0) / recentFive.length
          : null;

      const overallAvgRate =
        mainTrack.length > 0
          ? mainTrack.reduce((sum, item) => sum + item.acc_rate, 0) / mainTrack.length
          : null;

      let totalAccepted = 0;
      let totalSubmitted = 0;
      for (const ev of allEvents) {
        if (isKnownCount(ev.main_track?.num_acc)) totalAccepted += ev.main_track!.num_acc!;
        if (isKnownCount(ev.main_track?.num_sub)) totalSubmitted += ev.main_track!.num_sub!;
      }

      const partialEvents: PartialEventSummary[] = allEvents
        .filter((ev) => !isCompleteTrack(ev.main_track))
        .map((ev) => ({
          year: ev.year,
          ordinal: ev.ordinal ?? '',
          location: ev.location ?? '',
          location_status: ev.location_status,
          num_acc: isKnownCount(ev.main_track?.num_acc) ? ev.main_track!.num_acc! : null,
          num_sub: isKnownCount(ev.main_track?.num_sub) ? ev.main_track!.num_sub! : null,
          note: ev.note ?? '',
        }));

      const fullTitle = asArray(conf.metadata.series_full_title).map(stripHtml).join(', ');

      return {
        series: conf.series,
        slug,
        discipline: conf.discipline,
        disciplineLabel: DISCIPLINE_FULL_NAMES[conf.discipline] || conf.discipline,
        fullTitle,
        aliases: asArray(conf.metadata.aliases),
        mainDisciplines: asArray(conf.metadata.main_discipline),
        otherDisciplines: asArray(conf.metadata.other_discipline),
        parentOrgs: asArray(conf.metadata.parent_org).map(stripHtml),
        websites: extractUrls(conf.metadata.website),
        proceedings: extractUrls(conf.metadata.proceedings),
        secondTrackName: conf.metadata.second_track_name ?? '',
        note: stripHtml(conf.metadata.note ?? ''),
        foundingYear: FOUNDING_YEARS[conf.series] ?? null,
        totalEvents: allEvents.length,
        completeEvents: mainTrack.length,
        latestEventYear: allEvents[0]?.year ?? null,
        latestComplete,
        recentFiveAvgRate,
        recentFiveCount: recentFive.length,
        overallAvgRate,
        totalAccepted,
        totalSubmitted,
        submissionTrend: computeSubmissionTrend(allEvents),
        mainTrack,
        secondTrack,
        partialEvents,
        allEvents,
      };
    })
    .sort((a, b) => a.series.localeCompare(b.series));

  return cachedDetails;
}

export function getConferenceBySlug(slug: string): ConferenceDetailPayload | undefined {
  return getAllConferenceDetails().find((c) => c.slug === slug);
}

export function getConferenceBySeries(series: string): ConferenceDetailPayload | undefined {
  const lower = series.trim().toLowerCase();
  return getAllConferenceDetails().find(
    (c) =>
      c.series.toLowerCase() === lower ||
      c.aliases.some((alias) => alias.toLowerCase() === lower)
  );
}

export function getSearchIndex(): SearchIndexItem[] {
  return getAllConferenceDetails().map((c) => ({
    series: c.series,
    slug: c.slug,
    discipline: c.discipline,
    disciplineLabel: c.disciplineLabel,
    fullTitle: c.fullTitle,
    aliases: c.aliases,
    latestYear: c.latestComplete?.year ?? c.latestEventYear,
    latestRate: c.latestComplete?.acc_rate ?? null,
    latestSub: c.latestComplete?.num_sub ?? null,
    latestAcc: c.latestComplete?.num_acc ?? null,
    recentFiveAvgRate: c.recentFiveAvgRate,
    growthRate: c.submissionTrend ? Number(c.submissionTrend.percentChange.toFixed(1)) : null,
    totalEvents: c.totalEvents,
  }));
}

export function getDisciplineGroups(): Array<{
  discipline: string;
  label: string;
  conferences: ConferenceDetailPayload[];
}> {
  const byDiscipline = new Map<string, ConferenceDetailPayload[]>();
  for (const conf of getAllConferenceDetails()) {
    const list = byDiscipline.get(conf.discipline) ?? [];
    list.push(conf);
    byDiscipline.set(conf.discipline, list);
  }
  return [...byDiscipline.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([discipline, conferences]) => ({
      discipline,
      label: DISCIPLINE_FULL_NAMES[discipline] || discipline,
      conferences,
    }));
}

export function getGlobalSummaryCounts() {
  const all = getAllConferenceDetails();
  const totalConferences = all.length;
  const totalEvents = all.reduce((sum, c) => sum + c.totalEvents, 0);
  const totalDisciplines = new Set(all.map((c) => c.discipline)).size;
  const latestYear = Math.max(...all.map((c) => c.latestEventYear ?? 0));
  return { totalConferences, totalEvents, totalDisciplines, latestYear };
}

export function describeEventSummary(conf: ConferenceDetailPayload, event: YearlyEvent): string {
  const facts: string[] = [];
  if (isCompleteTrack(event.main_track)) {
    const rate = acceptanceRatePercent(event.main_track.num_acc, event.main_track.num_sub);
    facts.push(
      `accepted ${formatNumber(event.main_track.num_acc)} papers out of ${formatNumber(event.main_track.num_sub)} submissions, for an acceptance rate of ${formatRate(rate)}`
    );
  } else {
    if (isKnownCount(event.main_track?.num_acc)) {
      facts.push(`has ${formatNumber(event.main_track!.num_acc)} accepted papers recorded`);
    }
    if (isKnownCount(event.main_track?.num_sub)) {
      facts.push(`has ${formatNumber(event.main_track!.num_sub)} submissions recorded`);
    }
  }
  if (event.location) {
    facts.push(
      event.location_status === 'announced'
        ? `lists ${event.location} as its venue`
        : `was held in ${event.location}`
    );
  }
  if (facts.length === 0) {
    return `${conf.series} ${event.year} has a partial record in CS Conf Stats.`;
  }
  return `${conf.series} ${event.year} ${facts.join(', and ')}.`;
}
