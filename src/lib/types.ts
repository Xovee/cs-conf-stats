export interface TrackStats {
  track_name?: string;
  num_acc?: number;
  num_sub?: number;
}

export interface YearlyEvent {
  year: number;
  ordinal?: string;
  location?: string;
  location_status?: 'announced';
  main_track?: TrackStats;
  second_track?: TrackStats;
  note?: string;
}

export interface ConferenceMetadata {
  series_full_title: string | string[];
  aliases?: string[];
  main_discipline?: string[];
  other_discipline?: string[];
  parent_org?: string[];
  website?: string[];
  proceedings?: string[];
  second_track_name?: string;
  note?: string;
}

export interface RawConference {
  series: string;
  discipline: string;
  metadata: ConferenceMetadata;
  yearly_data: YearlyEvent[];
}

export interface RawConfData {
  conferences: RawConference[];
}

export interface CompleteTrackPoint {
  year: number;
  ordinal: string;
  num_acc: number;
  /** Legacy API name for all submissions not accepted in this track, including reviewed withdrawals. */
  num_rej: number;
  num_sub: number;
  acc_rate: number;
  location: string;
  note: string;
}

export interface PartialEventSummary {
  year: number;
  ordinal: string;
  location: string;
  location_status?: 'announced';
  num_acc: number | null;
  num_sub: number | null;
  note: string;
}

export interface SubmissionTrend {
  latestYear: number;
  baselineYear: number;
  eventSpanCount: number;
  latestSubmissions: number;
  baselineSubmissions: number;
  delta: number;
  percentChange: number;
}

export interface ConferenceDetailPayload {
  series: string;
  slug: string;
  discipline: string;
  disciplineLabel: string;
  fullTitle: string;
  aliases: string[];
  mainDisciplines: string[];
  otherDisciplines: string[];
  parentOrgs: string[];
  websites: string[];
  proceedings: string[];
  secondTrackName: string;
  note: string;
  foundingYear: number | null;
  totalEvents: number;
  completeEvents: number;
  latestEventYear: number | null;
  latestComplete: CompleteTrackPoint | null;
  recentFiveAvgRate: number | null;
  recentFiveCount: number;
  overallAvgRate: number | null;
  totalAccepted: number;
  totalSubmitted: number;
  submissionTrend: SubmissionTrend | null;
  mainTrack: CompleteTrackPoint[];
  secondTrack: CompleteTrackPoint[];
  partialEvents: PartialEventSummary[];
  allEvents: YearlyEvent[];
}

export interface SearchIndexItem {
  series: string;
  slug: string;
  discipline: string;
  disciplineLabel: string;
  fullTitle: string;
  aliases: string[];
  latestYear: number | null;
  latestRate: number | null;
  latestSub: number | null;
  latestAcc: number | null;
  recentFiveAvgRate: number | null;
  growthRate: number | null;
  totalEvents: number;
}

export interface FunFactsPayload {
  summary: {
    numVenues: number;
    numEvents: number;
    numCountries: number;
    numCities: number;
    totalAccepted: number;
    totalSubmitted: number;
    overallAcceptanceRate: number | null;
    popularCountry: string;
    popularCity: string;
    topSubject: string;
    topConference: string;
    biggestEventName: string;
    biggestEventAccepted: number;
    mostSelectiveName: string;
    mostSelectiveRate: number;
  };
  yearly: {
    years: number[];
    submissions: number[];
    acceptances: number[];
    rates: Array<number | null>;
  };
  countries: Array<{ name: string; value: number }>;
  cities: Array<{
    name: string;
    value: number;
    conferences: Array<{ year: number; name: string }>;
  }>;
  disciplines: Array<{ name: string; label: string; value: number }>;
  conferencePapers: Array<{ name: string; slug: string; value: number }>;
  submissionGrowth: Array<{
    series: string;
    slug: string;
    discipline: string;
    growth: number | null;
    baselineYear: number | null;
    latestYear: number | null;
    baselineSubmissions: number | null;
    latestSubmissions: number | null;
  }>;
  trendingStats: Array<{
    series: string;
    slug: string;
    discipline: string;
    growthPct: number;
    rateShiftPts: number;
    latestSub: number;
    latestRate: number;
    baselineYear: number;
    latestYear: number;
  }>;
  scatterAll: Array<{
    conf: string;
    slug: string;
    discipline: string;
    points: Array<[number, number, number, string]>; // [sub, acc, rate, eventName]
  }>;
  scatterLatest: Array<{
    conf: string;
    slug: string;
    discipline: string;
    point: [number, number, number, string];
  }>;
  mostPicky: Array<{ name: string; slug: string; value: number }>;
  mostPickySingle: Array<{
    name: string;
    conf: string;
    slug: string;
    rate: number;
    acc: number;
    sub: number;
  }>;
  mostGenerous: Array<{ name: string; slug: string; value: number }>;
  largestHistory: Array<{ name: string; slug: string; value: number; numConf: number }>;
  smallestYearly: Array<{ name: string; slug: string; avgAcc: number; totalAcc: number; numConf: number }>;
  oldestConferences: Array<{ name: string; slug: string; year: number }>;
  youngestConferences: Array<{ name: string; slug: string; year: number }>;
  disciplineEvolution: {
    years: number[];
    venueCounts: number[];
    groups: Array<{
      name: string;
      subfields: string[];
      conferences: Array<{ series: string; slug: string }>;
      counts: number[];
      shares: number[];
    }>;
  };
}
