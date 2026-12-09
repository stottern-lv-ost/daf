import { LIMITS, PRESETS, type Preset } from '../config.ts';
import type { SourceId } from './sources.ts';

/** Ein Absatz; die Quellen werden als Kurzbeleg am Ende angehängt. */
export interface Paragraph {
  readonly text: string;
  readonly cites?: readonly SourceId[];
}

export interface Section {
  readonly id: 'mechanism' | 'settings' | 'research' | 'safety';
  readonly title: string;
  readonly paragraphs: readonly Paragraph[];
}

export interface ExplainerContent {
  readonly title: string;
  readonly summary: readonly string[];
  readonly sections: readonly Section[];
}

function preset(id: Preset['id']): Preset {
  const p = PRESETS.find((x) => x.id === id);
  if (!p) throw new Error(`Preset ${id} fehlt in config.ts`);
  return p;
}

const fluency = preset('fluency');
const rate = preset('rate');
const demo = preset('demo');

export const EXPLAINER: ExplainerContent = {
  title: 'Was ist Delayed Auditory Feedback?',
  summary: [
    'Beim Delayed Auditory Feedback (DAF) hörst du deine eigene Stimme über Kopfhörer mit einer kurzen Verzögerung – meist zwischen 50 und 200 Millisekunden.',
    'Bei vielen Menschen, die stottern, wird das Sprechen dadurch sofort flüssiger. Wer sonst flüssig spricht, gerät dagegen oft ins Stocken.',
    'Wie stark das wirkt, ist von Person zu Person verschieden. Die App ersetzt keine Therapie.',
  ],
  sections: [
    {
      id: 'mechanism',
      title: 'Wie wirkt das?',
      paragraphs: [
        {
          text: 'Schon 1950 beschrieb Bernard Lee, dass verzögertes Hören der eigenen Stimme flüssig Sprechende ins Stocken bringt: Silben werden wiederholt oder gedehnt, man spricht lauter und langsamer.',
          cites: ['lee1950'],
        },
        {
          text: 'Bei Erwachsenen ist diese Störung bei etwa 200 Millisekunden am stärksten.',
          cites: ['stuart2002', 'chesters2015'],
        },
        {
          text: 'Bei vielen Menschen, die stottern, passiert das Gegenteil: Mit kurzer Verzögerung wird das Sprechen flüssiger – und zwar auch dann, wenn sie dabei nicht langsamer sprechen.',
          cites: ['kalinowski1993', 'kalinowski1996'],
        },
        {
          text: 'Eine Erklärung: Das Gehirn steuert Sprechen über gelernte Bewegungsabläufe und korrigiert sie zusätzlich über das Gehör. Menschen, die stottern, verlassen sich vermutlich zu stark auf diese Korrektur übers Gehör. Die Verzögerung verändert, wie diese Rückmeldung genutzt wird.',
          cites: ['civier2010', 'daliri2025'],
        },
        {
          text: 'Eine weitere Erklärung: Die verzögerte Stimme wirkt wie eine zweite Stimme – ähnlich wie beim Sprechen im Chor, das ebenfalls flüssiger macht.',
          cites: ['howell2004'],
        },
      ],
    },
    {
      id: 'settings',
      title: 'Welche Einstellung passt?',
      paragraphs: [
        {
          text: `„${fluency.label}“ (${fluency.delayMs} ms): Für flüssigeres Sprechen wirkten in Studien Verzögerungen von 50 bis 75 ms am besten, ohne das Sprechtempo zu bremsen.`,
          cites: ['kalinowski1996', 'antipova2008'],
        },
        {
          text: `„${rate.label}“ (${rate.delayMs} ms): Längere Verzögerungen verlangsamen das Sprechen. Das wurde zum Beispiel bei Parkinson untersucht – dabei kann allerdings auch die Verständlichkeit leiden.`,
          cites: ['brendel2004'],
        },
        {
          text: `„${demo.label}“ (${demo.delayMs} ms): Bei etwa 200 ms geraten flüssig Sprechende am stärksten ins Stocken. Gut geeignet, um den Effekt selbst zu erleben.`,
          cites: ['stuart2002'],
        },
        {
          text: 'Welche Verzögerung hilft, ist sehr individuell. Probier mit dem Regler verschiedene Werte aus.',
          cites: ['antipova2008', 'foundas2004'],
        },
        {
          text: '„Systemlatenz einrechnen“: Computer und Browser verzögern den Ton schon selbst um einige Millisekunden. Ist die Option an, zieht die App diese Zeit ab, damit die eingestellte Verzögerung ungefähr der hörbaren entspricht.',
          cites: ['kaufman2021'],
        },
      ],
    },
    {
      id: 'research',
      title: 'Was sagt die Forschung?',
      paragraphs: [
        {
          text: 'Kurzfristig ist die Wirkung gut belegt: Unter veränderter Rückmeldung stottern viele Betroffene sofort weniger.',
          cites: ['lincoln2006', 'buffon2025'],
        },
        {
          text: 'Langfristig ist sie unsicher. In einer Alltagsstudie mit sieben Erwachsenen stotterten nach einigen Wochen drei von ihnen mit Gerät sogar mehr als ohne.',
          cites: ['odonnell2008'],
        },
        {
          text: 'Nicht alle profitieren gleich. In einer Studie half die Verzögerung vor allem Menschen mit einer bestimmten Besonderheit im Hörzentrum des Gehirns, die auch stärker stotterten.',
          cites: ['foundas2004'],
        },
        {
          text: 'Übersichtsarbeiten bemängeln, dass Geräte schneller entwickelt wurden als die Forschung dazu, und halten die Belege noch nicht für ausreichend für eine klare Therapieempfehlung.',
          cites: ['lincoln2006', 'andrade2011'],
        },
      ],
    },
    {
      id: 'safety',
      title: 'Grenzen & Sicherheit',
      paragraphs: [
        {
          text: 'Diese App ist kein Medizinprodukt und ersetzt keine logopädische Therapie. Wenn du stotterst, sprich am besten mit einer Fachperson darüber, ob und wie DAF für dich sinnvoll ist.',
        },
        {
          text: 'Für Kinder sehen Fachleute derzeit keine ausreichende Grundlage, solche Geräte einzusetzen. Kinder sollten DAF nur mit fachlicher Begleitung nutzen.',
          cites: ['lincoln2006'],
        },
        {
          text: 'Nutze kabelgebundene Kopfhörer. Über Lautsprecher entsteht Rückkopplung, und Bluetooth-Kopfhörer verzögern den Ton oft deutlich stärker, als sie angeben.',
          cites: ['kaufman2021'],
        },
        {
          text: `Starte mit niedriger Lautstärke. Die App begrenzt die Verstärkung auf ${LIMITS.maxGain * 100} %, laut werden kann es trotzdem.`,
        },
      ],
    },
  ],
};

/** Alle Quellen eines Abschnitts in Reihenfolge des ersten Auftretens, ohne Duplikate. */
export function sectionSources(section: Section): SourceId[] {
  return [...new Set(section.paragraphs.flatMap((p) => p.cites ?? []))];
}
