/**
 * Quellenverzeichnis für den Erklär-Dialog.
 * Alle Einträge stammen aus RECHERCHE.md, Abschnitt 9, und wurden dort
 * über NCBI E-Utilities bzw. Crossref verifiziert.
 */

export interface Source {
  /** Kurzbeleg im Text, z. B. „Kalinowski & Stuart“ */
  readonly cite: string;
  readonly year: number;
  /** Autor:innen für die Literaturliste */
  readonly authors: string;
  readonly title: string;
  /** Zeitschrift inkl. Band/Seiten bzw. Publikationsort */
  readonly container: string;
  readonly doi?: string;
  readonly pmcid?: string;
  readonly url?: string;
}

export const SOURCES = {
  lee1950: {
    cite: 'Lee',
    year: 1950,
    authors: 'Lee, B. S.',
    title: 'Some effects of side-tone delay',
    container: 'Journal of the Acoustical Society of America, 22, 639–640',
    doi: '10.1121/1.1906665',
  },
  stuart2002: {
    cite: 'Stuart et al.',
    year: 2002,
    authors: 'Stuart, A., Kalinowski, J., Rastatter, M. P., & Lynch, K.',
    title: 'Effect of delayed auditory feedback on normal speakers at two speech rates',
    container: 'Journal of the Acoustical Society of America, 111(5), 2237–2241',
    doi: '10.1121/1.1466868',
  },
  chesters2015: {
    cite: 'Chesters et al.',
    year: 2015,
    authors: 'Chesters, J., Baghai-Ravary, L., & Möttönen, R.',
    title: 'The effects of delayed auditory and visual feedback on speech production',
    container: 'Journal of the Acoustical Society of America, 137(2), 873–883',
    doi: '10.1121/1.4906266',
  },
  kalinowski1993: {
    cite: 'Kalinowski et al.',
    year: 1993,
    authors: 'Kalinowski, J., Armson, J., Roland-Mieszkowski, M., Stuart, A., & Gracco, V. L.',
    title: 'Effects of alterations in auditory feedback and speech rate on stuttering frequency',
    container: 'Language and Speech, 36(1), 1–16',
    doi: '10.1177/002383099303600101',
  },
  kalinowski1996: {
    cite: 'Kalinowski & Stuart',
    year: 1996,
    authors: 'Kalinowski, J., & Stuart, A.',
    title: 'Stuttering amelioration at various auditory feedback delays and speech rates',
    container: 'European Journal of Disorders of Communication, 31(3), 259–269',
    doi: '10.3109/13682829609033157',
  },
  antipova2008: {
    cite: 'Antipova et al.',
    year: 2008,
    authors: 'Antipova, E. A., Purdy, S. C., Blakeley, M., & Williams, S.',
    title: 'Effects of altered auditory feedback (AAF) on stuttering frequency during monologue speech production',
    container: 'Journal of Fluency Disorders, 33(4), 274–290',
    doi: '10.1016/j.jfludis.2008.09.002',
  },
  civier2010: {
    cite: 'Civier et al.',
    year: 2010,
    authors: 'Civier, O., Tasko, S. M., & Guenther, F. H.',
    title: 'Overreliance on auditory feedback may lead to sound/syllable repetitions',
    container: 'Journal of Fluency Disorders, 35(3), 246–279',
    doi: '10.1016/j.jfludis.2010.05.002',
  },
  daliri2025: {
    cite: 'Daliri et al.',
    year: 2025,
    authors: 'Daliri, A., Honda, S., & Max, L.',
    title: 'Delayed auditory feedback increases speech production variability in typically fluent adults but has the opposite effect in stuttering adults',
    container: 'Frontiers in Human Neuroscience, 19, 1628114',
    doi: '10.3389/fnhum.2025.1628114',
  },
  howell2004: {
    cite: 'Howell',
    year: 2004,
    authors: 'Howell, P.',
    title: 'Effects of delayed auditory feedback and frequency-shifted feedback on speech control and some potentials for future development of prosthetic aids for stammering',
    container: 'Stammering Research, 1(1), 31–46',
    pmcid: 'PMC2231594',
  },
  brendel2004: {
    cite: 'Brendel et al.',
    year: 2004,
    authors: 'Brendel, B., Lowit, A., & Howell, P.',
    title: "The effects of delayed and frequency shifted feedback on speakers with Parkinson's disease",
    container: 'Journal of Medical Speech-Language Pathology, 12(4), 131–138',
    pmcid: 'PMC2661057',
  },
  foundas2004: {
    cite: 'Foundas et al.',
    year: 2004,
    authors: 'Foundas, A. L., Bollich, A. M., Feldman, J., Corey, D. M., et al.',
    title: 'Aberrant auditory processing and atypical planum temporale in developmental stuttering',
    container: 'Neurology, 63(9), 1640–1646',
    doi: '10.1212/01.wnl.0000142993.33158.2a',
  },
  odonnell2008: {
    cite: "O'Donnell et al.",
    year: 2008,
    authors: "O'Donnell, J. J., Armson, J., & Kiefte, M.",
    title: 'The effectiveness of SpeechEasy during situations of daily living',
    container: 'Journal of Fluency Disorders, 33(2), 99–119',
    doi: '10.1016/j.jfludis.2008.02.001',
  },
  lincoln2006: {
    cite: 'Lincoln et al.',
    year: 2006,
    authors: 'Lincoln, M., Packman, A., & Onslow, M.',
    title: 'Altered auditory feedback and the treatment of stuttering: A review',
    container: 'Journal of Fluency Disorders, 31(2), 71–89',
    doi: '10.1016/j.jfludis.2006.04.001',
  },
  buffon2025: {
    cite: 'Buffon et al.',
    year: 2025,
    authors: 'Buffon, Trindade, Souza, Beber et al.',
    title: 'Immediate effect of altered auditory feedback for stuttering treatment',
    container: 'Distúrbios da Comunicação, 37(3)',
    doi: '10.23925/2176-2724.2025v37i3e71028',
  },
  andrade2011: {
    cite: 'Andrade & Juste',
    year: 2011,
    authors: 'Andrade, C. R. F. de, & Juste, F. S.',
    title: 'Systematic review of delayed auditory feedback effectiveness for stuttering reduction',
    container: 'Jornal da Sociedade Brasileira de Fonoaudiologia, 23(2)',
    doi: '10.1590/S2179-64912011000200018',
  },
  kaufman2021: {
    cite: 'Kaufman',
    year: 2021,
    authors: 'Kaufman, J.',
    title: 'Browser Audio Latency',
    container: 'Blogbeitrag',
    url: 'https://jefftkaufman.substack.com/p/browser-audio-latency',
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

/** Bevorzugt DOI, dann PubMed Central, dann die direkte URL. */
export function sourceUrl(s: Source): string {
  if (s.doi) return `https://doi.org/${s.doi}`;
  if (s.pmcid) return `https://pmc.ncbi.nlm.nih.gov/articles/${s.pmcid}/`;
  if (s.url) return s.url;
  throw new Error(`Quelle ohne Link: ${s.cite} ${s.year}`);
}

/** „Kalinowski & Stuart 1996; Antipova et al. 2008“ */
export function formatCitation(ids: readonly SourceId[]): string {
  return ids.map((id) => `${SOURCES[id].cite} ${SOURCES[id].year}`).join('; ');
}
