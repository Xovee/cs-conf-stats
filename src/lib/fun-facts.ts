import {
  DISCIPLINE_FULL_NAMES,
  FOUNDING_YEARS,
  getAllConferenceDetails,
  isCompleteTrack,
  isKnownCount,
} from './conferences';
import type { FunFactsPayload } from './types';

const COUNTRY_TO_CODE: Record<string, string> = {
  USA: 'US',
  'United States': 'US',
  Canada: 'CA',
  China: 'CN',
  Australia: 'AU',
  Online: 'Online',
  Singapore: 'SG',
  UK: 'GB',
  France: 'FR',
  Italy: 'IT',
  Spain: 'ES',
  Korea: 'KR',
  Japan: 'JP',
  'The Netherlands': 'NL',
  Netherlands: 'NL',
  Austria: 'AT',
  India: 'IN',
  Ireland: 'IE',
  Sweden: 'SE',
  Greece: 'GR',
  Switzerland: 'CH',
  Germany: 'DE',
  Hungary: 'HU',
  Israel: 'IL',
  Finland: 'FI',
  Portugal: 'PT',
  Denmark: 'DK',
  'Czech Republic': 'CZ',
  Argentina: 'AR',
  Barbados: 'BB',
  Belgium: 'BE',
  Brazil: 'BR',
  Bulgaria: 'BG',
  Chile: 'CL',
  Croatia: 'HR',
  Cyprus: 'CY',
  'Dominican Republic': 'DO',
  Egypt: 'EG',
  Estonia: 'EE',
  Iceland: 'IS',
  Latvia: 'LV',
  Luxembourg: 'LU',
  Malaysia: 'MY',
  Mexico: 'MX',
  Morocco: 'MA',
  'New Zealand': 'NZ',
  Norway: 'NO',
  Poland: 'PL',
  'Puerto Rico': 'PR',
  Qatar: 'QA',
  Romania: 'RO',
  Russia: 'RU',
  Rwanda: 'RW',
  Serbia: 'RS',
  Slovenia: 'SI',
  'South Africa': 'ZA',
  Thailand: 'TH',
  Turkey: 'TR',
  UAE: 'AE',
  'United Arab Emirates': 'AE',
  Vietnam: 'VN',
};

function getCountryFlag(countryName: string): string {
  const code = COUNTRY_TO_CODE[countryName];
  if (!code || code === 'Online') return '';
  const codePoints = code
    .toUpperCase()
    .split('')
    .map((ch) => 127397 + ch.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

const MACRO_DISCIPLINE_ORDER = [
  'AI & ML',
  'Computer Vision',
  'NLP',
  'Robotics',
  'Systems & Security',
  'Data, IR & Web',
  'SE, PL & Theory',
  'HCI, Graphics & Media',
  'Other',
] as const;

function getMacroDiscipline(discipline: string): (typeof MACRO_DISCIPLINE_ORDER)[number] {
  if (discipline === 'AI & ML') return 'AI & ML';
  if (discipline === 'CV') return 'Computer Vision';
  if (discipline === 'NLP') return 'NLP';
  if (discipline === 'Robotics') return 'Robotics';
  if (['OS', 'Network', 'Arch', 'HPC', 'Security', 'Cryptology', 'Mobile'].includes(discipline)) {
    return 'Systems & Security';
  }
  if (['DB', 'DM', 'IR', 'Web'].includes(discipline)) return 'Data, IR & Web';
  if (['Software', 'PL', 'Theory', 'FMV'].includes(discipline)) return 'SE, PL & Theory';
  if (['HCI', 'Graphics', 'VIS', 'Multimedia'].includes(discipline)) return 'HCI, Graphics & Media';
  return 'Other';
}

let cachedFunFacts: FunFactsPayload | null = null;

export function buildFunFactsPayload(): FunFactsPayload {
  if (cachedFunFacts) {
    return cachedFunFacts;
  }

  const conferences = getAllConferenceDetails();
  const cityCount = new Map<string, number>();
  const cityConferences = new Map<string, Array<{ year: number; name: string }>>();
  const countryCount = new Map<string, number>();
  const disciplineCounts = new Map<string, number>();
  const yearlyCounts = new Map<
    number,
    { totalAcc: number; totalSub: number; pairedAcc: number; pairedSub: number }
  >();

  const singleConfs: Array<{
    name: string;
    conf: string;
    slug: string;
    discipline: string;
    sub: number;
    acc: number;
    rate: number;
  }> = [];

  const acceptedEvents: Array<{ name: string; acc: number }> = [];

  let totalEvents = 0;
  let totalAccepted = 0;
  let totalSubmitted = 0;
  let pairedAccepted = 0;
  let pairedSubmitted = 0;

  const seriesStats = new Map<
    string,
    {
      slug: string;
      totalAcc: number;
      totalSub: number;
      numAccEvents: number;
      accRates: number[];
    }
  >();

  for (const conf of conferences) {
    const stat = {
      slug: conf.slug,
      totalAcc: 0,
      totalSub: 0,
      numAccEvents: 0,
      accRates: [] as number[],
    };
    seriesStats.set(conf.series, stat);

    for (const ev of conf.allEvents) {
      totalEvents += 1;

      if (typeof ev.location === 'string' && ev.location.includes(',')) {
        const parts = ev.location.split(',');
        const country = parts[parts.length - 1].trim();
        const city = parts[0].trim();
        const flag = getCountryFlag(country);
        const cityWithFlag = flag ? `${city} ${flag}` : city;
        const countryWithFlag = flag ? `${country} ${flag}` : country;

        cityCount.set(cityWithFlag, (cityCount.get(cityWithFlag) ?? 0) + 1);
        const list = cityConferences.get(cityWithFlag) ?? [];
        list.push({ year: ev.year, name: `${conf.series} ${ev.year}` });
        cityConferences.set(cityWithFlag, list);

        countryCount.set(countryWithFlag, (countryCount.get(countryWithFlag) ?? 0) + 1);
      }

      const numAcc = ev.main_track?.num_acc;
      const numSub = ev.main_track?.num_sub;
      const hasAcc = isKnownCount(numAcc);
      const hasSub = isKnownCount(numSub);
      const complete = isCompleteTrack(ev.main_track);

      if (hasAcc) {
        stat.totalAcc += numAcc!;
        stat.numAccEvents += 1;
        totalAccepted += numAcc!;
        acceptedEvents.push({ name: `${conf.series} ${ev.year}`, acc: numAcc! });
        disciplineCounts.set(conf.discipline, (disciplineCounts.get(conf.discipline) ?? 0) + numAcc!);
      }

      if (hasSub) {
        stat.totalSub += numSub!;
        totalSubmitted += numSub!;
      }

      if (complete) {
        const rate = Number(((numAcc! / numSub!) * 100).toFixed(2));
        stat.accRates.push(rate);
        pairedAccepted += numAcc!;
        pairedSubmitted += numSub!;
        singleConfs.push({
          name: `${conf.series} ${ev.year}`,
          conf: conf.series,
          slug: conf.slug,
          discipline: conf.discipline,
          sub: numSub!,
          acc: numAcc!,
          rate,
        });
      }

      const y = yearlyCounts.get(ev.year) ?? {
        totalAcc: 0,
        totalSub: 0,
        pairedAcc: 0,
        pairedSub: 0,
      };
      if (hasAcc) y.totalAcc += numAcc!;
      if (hasSub) y.totalSub += numSub!;
      if (complete) {
        y.pairedAcc += numAcc!;
        y.pairedSub += numSub!;
      }
      yearlyCounts.set(ev.year, y);
    }
  }

  for (const list of cityConferences.values()) {
    list.sort((a, b) => b.year - a.year);
  }

  const sortedCountries = [...countryCount.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const countriesTop = sortedCountries.slice(0, 39);
  const remainingCountrySum = sortedCountries.slice(39).reduce((s, x) => s + x.value, 0);
  if (remainingCountrySum > 0) {
    countriesTop.push({ name: 'Others', value: remainingCountrySum });
  }

  const sortedCities = [...cityCount.entries()]
    .map(([name, value]) => ({
      name,
      value,
      conferences: cityConferences.get(name) ?? [],
    }))
    .sort((a, b) => b.value - a.value);

  const popularCity =
    sortedCities.find((c) => c.name !== 'Online' && !c.name.startsWith('Online '))?.name ?? sortedCities[0]?.name ?? 'N/A';

  const disciplines = [...disciplineCounts.entries()]
    .map(([name, value]) => ({
      name,
      label: DISCIPLINE_FULL_NAMES[name] || name,
      value,
    }))
    .sort((a, b) => b.value - a.value);

  const conferencePapers = [...seriesStats.entries()]
    .map(([name, s]) => ({ name, slug: s.slug, value: s.totalAcc }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);

  const topConference = [...seriesStats.entries()].sort((a, b) => b[1].totalSub - a[1].totalSub)[0]?.[0] ?? 'N/A';
  const biggestEvent = [...acceptedEvents].sort((a, b) => b.acc - a.acc)[0] ?? { name: 'N/A', acc: 0 };
  const mostSelective = [...singleConfs].sort((a, b) => a.rate - b.rate)[0] ?? { name: 'N/A', rate: 0 };

  const years = [...yearlyCounts.keys()].sort((a, b) => a - b);
  const submissions = years.map((yr) => yearlyCounts.get(yr)!.totalSub);
  const acceptances = years.map((yr) => yearlyCounts.get(yr)!.totalAcc);
  const rates = years.map((yr) => {
    const item = yearlyCounts.get(yr)!;
    return item.pairedSub > 0 ? Number(((item.pairedAcc / item.pairedSub) * 100).toFixed(2)) : 0;
  });

  // Submission growth (5th-latest to latest recorded submission event)
  const submissionGrowth = conferences
    .map((conf) => {
      const subEvents = conf.allEvents
        .filter((ev) => isKnownCount(ev.main_track?.num_sub))
        .sort((a, b) => b.year - a.year);
      const latest = subEvents[0] ?? null;
      const baseline = subEvents[4] ?? null;
      const growth =
        latest && baseline
          ? Number(
              (((latest.main_track!.num_sub! - baseline.main_track!.num_sub!) /
                baseline.main_track!.num_sub!) *
                100).toFixed(1)
            )
          : null;
      return {
        series: conf.series,
        slug: conf.slug,
        discipline: conf.discipline,
        growth,
        baselineYear: baseline?.year ?? null,
        latestYear: latest?.year ?? null,
        baselineSubmissions: baseline?.main_track?.num_sub ?? null,
        latestSubmissions: latest?.main_track?.num_sub ?? null,
      };
    })
    .sort((a, b) => {
      if (a.growth === null && b.growth === null) return a.series.localeCompare(b.series);
      if (a.growth === null) return 1;
      if (b.growth === null) return -1;
      return b.growth - a.growth || a.series.localeCompare(b.series);
    });

  // Trending stats: recent 5-event submission growth % vs acceptance-rate shift (percentage points)
  const trendingStats = conferences
    .map((conf) => {
      const completeDesc = [...conf.mainTrack].sort((a, b) => b.year - a.year);
      if (completeDesc.length < 4) return null;
      const latest = completeDesc[0];
      const baseline = completeDesc[Math.min(4, completeDesc.length - 1)];
      const growthPct = Number(
        (((latest.num_sub - baseline.num_sub) / baseline.num_sub) * 100).toFixed(1)
      );
      const rateShiftPts = Number((latest.acc_rate - baseline.acc_rate).toFixed(2));
      return {
        series: conf.series,
        slug: conf.slug,
        discipline: conf.discipline,
        growthPct,
        rateShiftPts,
        latestSub: latest.num_sub,
        latestRate: latest.acc_rate,
        baselineYear: baseline.year,
        latestYear: latest.year,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.growthPct - a.growthPct);

  // Scatter data grouped by conference
  const scatterMap = new Map<
    string,
    {
      conf: string;
      slug: string;
      discipline: string;
      points: Array<[number, number, number, string]>;
    }
  >();
  for (const sc of singleConfs) {
    const entry = scatterMap.get(sc.conf) ?? {
      conf: sc.conf,
      slug: sc.slug,
      discipline: sc.discipline,
      points: [],
    };
    entry.points.push([sc.sub, sc.acc, sc.rate, sc.name]);
    scatterMap.set(sc.conf, entry);
  }
  const scatterAll = [...scatterMap.values()].sort((a, b) => a.conf.localeCompare(b.conf));
  const scatterLatest = conferences
    .filter((c) => c.latestComplete !== null)
    .map((c) => ({
      conf: c.series,
      slug: c.slug,
      discipline: c.discipline,
      point: [
        c.latestComplete!.num_sub,
        c.latestComplete!.num_acc,
        c.latestComplete!.acc_rate,
        `${c.series} ${c.latestComplete!.year}`,
      ] as [number, number, number, string],
    }));

  const aggregatedAccRates = [...seriesStats.entries()]
    .filter(([, s]) => s.accRates.length > 0)
    .map(([name, s]) => ({
      name,
      slug: s.slug,
      value: Number((s.accRates.reduce((a, b) => a + b, 0) / s.accRates.length).toFixed(2)),
    }));

  const mostPicky = [...aggregatedAccRates].sort((a, b) => a.value - b.value).slice(0, 20);
  const mostGenerous = [...aggregatedAccRates].sort((a, b) => b.value - a.value).slice(0, 25);

  const mostPickySingle = [...singleConfs]
    .sort((a, b) => a.rate - b.rate)
    .slice(0, 20)
    .map(({ name, conf, slug, rate, acc, sub }) => ({ name, conf, slug, rate, acc, sub }));

  const aggregatedNumAcc = [...seriesStats.entries()]
    .filter(([, s]) => s.numAccEvents > 0)
    .map(([name, s]) => ({
      name,
      slug: s.slug,
      value: s.totalAcc,
      numConf: s.numAccEvents,
      avgAcc: Number((s.totalAcc / s.numAccEvents).toFixed(1)),
    }));

  const largestHistory = [...aggregatedNumAcc]
    .sort((a, b) => b.value - a.value)
    .slice(0, 25)
    .map(({ name, slug, value, numConf }) => ({ name, slug, value, numConf }));

  const smallestYearly = [...aggregatedNumAcc]
    .sort((a, b) => a.avgAcc - b.avgAcc)
    .slice(0, 20)
    .map(({ name, slug, avgAcc, value, numConf }) => ({
      name,
      slug,
      avgAcc,
      totalAcc: value,
      numConf,
    }));

  const slugBySeries = new Map(conferences.map((c) => [c.series, c.slug]));
  const foundingList = Object.entries(FOUNDING_YEARS)
    .filter(([name]) => slugBySeries.has(name))
    .map(([name, year]) => ({ name, slug: slugBySeries.get(name)!, year }));

  const oldestConferences = [...foundingList].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name)).slice(0, 25);
  const youngestConferences = [...foundingList].sort((a, b) => b.year - a.year || a.name.localeCompare(b.name)).slice(0, 25);

  // Discipline Evolution (from 1996 through latest well-covered year)
  const accByYearEntries = new Map<number, Array<{ series: string; macro: string; acc: number }>>();

  for (const conf of conferences) {
    const macro = getMacroDiscipline(conf.discipline);
    for (const ev of conf.allEvents) {
      if (isKnownCount(ev.main_track?.num_acc)) {
        const list = accByYearEntries.get(ev.year) ?? [];
        list.push({ series: conf.series, macro, acc: ev.main_track!.num_acc! });
        accByYearEntries.set(ev.year, list);
      }
    }
  }

  const maxStableYear = Math.max(
    ...[...accByYearEntries.entries()].filter(([, list]) => list.length >= 30).map(([yr]) => yr)
  );
  const stableAccYears = [...accByYearEntries.keys()]
    .filter((yr) => yr >= 1996 && yr <= maxStableYear)
    .sort((a, b) => a - b);

  const disciplineEvolution = {
    years: stableAccYears,
    venueCounts: stableAccYears.map((yr) => (accByYearEntries.get(yr) ?? []).length),
    groups: MACRO_DISCIPLINE_ORDER.map((groupName) => {
      const groupConfs = conferences
        .filter((c) => getMacroDiscipline(c.discipline) === groupName)
        .sort((a, b) => a.series.localeCompare(b.series));
      const subfields = [...new Set(groupConfs.map((c) => c.discipline).filter(Boolean))].sort();
      const counts: number[] = [];
      const shares: number[] = [];
      for (const yr of stableAccYears) {
        const list = accByYearEntries.get(yr) ?? [];
        const total = list.reduce((s, x) => s + x.acc, 0);
        const count = list.filter((x) => x.macro === groupName).reduce((s, x) => s + x.acc, 0);
        counts.push(count);
        shares.push(total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0);
      }
      return {
        name: groupName,
        subfields,
        conferences: groupConfs.map((c) => ({ series: c.series, slug: c.slug })),
        counts,
        shares,
      };
    }),
  };

  cachedFunFacts = {
    summary: {
      numVenues: conferences.length,
      numEvents: totalEvents,
      numCountries: countryCount.size,
      numCities: cityCount.size,
      totalAccepted,
      totalSubmitted,
      overallAcceptanceRate:
        pairedSubmitted > 0 ? Number(((pairedAccepted / pairedSubmitted) * 100).toFixed(2)) : 0,
      popularCountry: sortedCountries[0]?.name ?? 'N/A',
      popularCity,
      topSubject: disciplines[0]?.name ?? 'N/A',
      topConference,
      biggestEventName: biggestEvent.name,
      biggestEventAccepted: biggestEvent.acc,
      mostSelectiveName: mostSelective.name,
      mostSelectiveRate: mostSelective.rate,
    },
    yearly: { years, submissions, acceptances, rates },
    countries: countriesTop,
    cities: sortedCities.slice(0, 40),
    disciplines,
    conferencePapers: conferencePapers.slice(0, 35),
    submissionGrowth,
    trendingStats,
    scatterAll,
    scatterLatest,
    mostPicky,
    mostPickySingle,
    mostGenerous,
    largestHistory,
    smallestYearly,
    oldestConferences,
    youngestConferences,
    disciplineEvolution,
  };

  return cachedFunFacts;
}
