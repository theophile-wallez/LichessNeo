import type { Piece } from '#shared/chess/index.ts';
import type { MotifKind } from '#page/review/chess/motifs.ts';
import {
  isPressureKind,
  PRESSURE_PIECES,
  type PressureKind,
} from '#page/review/chess/motifs-pressure.ts';
import { capitalize, definiteOn, definiteOnObl, pairOfObl, pieceObl } from './hi-grammar.ts';
import type { MotifNamer, Named, PressureNamer, Viewer, Ways } from './types.ts';

// The piece a pin holds is its own side's: named once whose they are, not twice.
const bare = (piece: Piece): string => pieceObl(piece);

// The tactic that wins the material along a line, named after its move:
// "16. Qc7+ फ़ोर्क है।"

type MotifSentence = (move: string, first: Named, second: Named | undefined) => Ways | null;
type MotifSentences = Readonly<
  Record<Exclude<MotifKind, 'pinnedDefender' | PressureKind>, MotifSentence>
>;

// Tactics that attack: a fork, a pin, a skewer, a discovered attack.
function attacksHi(
  viewer: Viewer,
): Pick<MotifSentences, 'fork' | 'pin' | 'skewer' | 'discoveredAttack'> {
  const the = (named: Named): string => definiteOn(viewer, named);
  const theObl = (named: Named): string => definiteOnObl(viewer, named);
  const The = (named: Named): string => capitalize(the(named));
  return {
    fork: (move, first, second) => {
      if (!second) return null;
      const both = pairOfObl(viewer, first.piece, second.piece);
      return [
        `${move} फोर्क है: ${both} पर एक साथ हमला।`,
        `${move} से ${both} पर फोर्क होता है।`,
        `${move} के साथ एक फोर्क: ${both} पर हमला।`,
      ];
    },
    // A pin isn't always its move's doing: the pinned piece can't take back.
    pin: (_move, first, second) =>
      second
        ? [
            `${The(first)} ${bare(second.piece)} से पिन है।`,
            `${The(first)} फँसा हुआ है, ${bare(second.piece)} से पिन।`,
          ]
        : null,
    skewer: (move, first, second) =>
      second
        ? [
            `${move} एक स्क्यूअर है: ${the(first)} निशाने पर है, और उसके पीछे ${the(second)} गिर जाता है।`,
            `${move} के साथ एक स्क्यूअर: ${the(first)} हिलता है, और ${the(second)} गिर जाता है।`,
          ]
        : null,
    discoveredAttack: (move, first) => [
      `${move} से ${theObl(first)} पर एक खुला हमला होता है।`,
      `${move} के साथ ${theObl(first)} पर एक खुला हमला।`,
    ],
  };
}

// Tactics that win a piece: checks that uncover, a defender taken, a piece trapped or loose.
function strikesHi(
  viewer: Viewer,
): Omit<MotifSentences, 'fork' | 'pin' | 'skewer' | 'discoveredAttack'> {
  const the = (named: Named): string => definiteOn(viewer, named);
  const theObl = (named: Named): string => definiteOnObl(viewer, named);
  const The = (named: Named): string => capitalize(the(named));
  return {
    discoveredCheck: (move, _king, won) =>
      won
        ? [
            `${move} एक खुली शह है, और ${the(won)} गिर जाता है।`,
            `${move} के साथ खुली शह, और ${the(won)} चला जाता है।`,
          ]
        : null,
    doubleCheck: (move, _king, won) =>
      won
        ? [
            `${move} दोहरी शह है, और ${the(won)} गिर जाता है।`,
            `${move} के साथ दोहरी शह: ${the(won)} गिर जाता है।`,
          ]
        : null,
    capturingDefender: (move, first, second) =>
      second
        ? [
            `${move} से ${theObl(first)} को लिया जाता है, जो ${theObl(second)} की रक्षा करता था।`,
            `${move} से रक्षक ${the(first)} हट जाता है, और ${the(second)} खुला छूट जाता है।`,
          ]
        : null,
    trappedPiece: (_move, first) => [
      `${The(first)} फँस गया है: जाने के लिए कोई घर नहीं।`,
      `${The(first)} पकड़ा गया है, भागने के लिए कोई घर नहीं।`,
    ],
    hangingPiece: (_move, first) => [
      `${The(first)} बिना रक्षा के छूट गया था।`,
      `${theObl(first)} की रक्षा करने वाला कोई नहीं था।`,
    ],
    xray: (move, first, second) =>
      second
        ? [
            `एक एक्स-रे: ${theObl(second)} के पार ${the(first)} ${move} का समर्थन करता है।`,
            `${move}, और ${the(first)} ${theObl(second)} के आर-पार देख लेता है: एक एक्स-रे।`,
          ]
        : null,
    attraction: (move, first) => [
      `${move} ${theObl(first)} को एक घातक घर की ओर खींचता है।`,
      `एक आकर्षण: ${move} ${theObl(first)} को भीतर खींच लेता है।`,
    ],
    interference: (move, first, second) =>
      second
        ? [
            `${move} से ${theObl(first)} का ${theObl(second)} से संपर्क कट जाता है।`,
            `एक हस्तक्षेप: ${move} ${theObl(first)} और ${theObl(second)} के बीच आ जाता है।`,
          ]
        : null,
    clearance: (move, first) => [
      `${move} से ${theObl(first)} का रास्ता साफ़ होता है।`,
      `एक क्लीयरेंस: ${move} ${theObl(first)} के रास्ते से हट जाता है।`,
    ],
  };
}

export function motifHi(viewer: Viewer): MotifNamer {
  const sentences: MotifSentences = { ...attacksHi(viewer), ...strikesHi(viewer) };
  return (kind, move, pieces) => {
    // Said apart, plainly then square by square (coach/motif-fact.ts).
    if (kind === 'pinnedDefender' || isPressureKind(kind)) return null;
    const [first, second] = pieces;
    return first ? sentences[kind](move, first, second) : null;
  };
}

// The pressure that wins it, each piece by its square when it's one of several.
// Subjects take the nominative ("f4 का आपका ऊँट"), postpositions the oblique
// ("f4 के आपके ऊँट"), as hi-grammar's postpositions demand.
export function pressureHi(viewer: Viewer): PressureNamer {
  const the = (named: Named): string => definiteOn(viewer, named);
  const theObl = (named: Named): string => definiteOnObl(viewer, named);
  const sentences: Readonly<
    Record<PressureKind, (move: string, first: Named, second: Named) => Ways>
  > = {
    deflection: (move, defender, target) => [
      `${move} से ${theObl(defender)} को दूर खींचा जाता है, और ${the(target)} गिर जाता है।`,
      `${move} के बाद ${theObl(defender)} पर ज़्यादा बोझ है: वह वापस ले भी नहीं सकता और ${theObl(target)} की रक्षा भी नहीं कर सकता।`,
      `${move} के बाद, ${the(defender)} वापस ले लेता है और अब ${theObl(target)} की रक्षा नहीं करता।`,
    ],
    chasedDefender: (move, defender, target) => [
      `${move} से ${theObl(defender)} को भगाया जाता है, और ${the(target)} अपनी रक्षा खो देता है।`,
      `${move} ${theObl(defender)} को ${theObl(target)} से दूर भगाता है।`,
    ],
    doubleAttack: (move, first, second) => [
      `${move} एक साथ ${theObl(first)} और ${theObl(second)} पर हमला करता है।`,
      `${move} के साथ एक डबल हमला: ${theObl(first)} और ${theObl(second)} पर।`,
    ],
    outnumbered: (_move, target) => [
      `${theObl(target)} पर रक्षा से ज़्यादा हमले होते हैं।`,
      `${theObl(target)} के पास हमलावर, रक्षकों से ज़्यादा हैं।`,
      `${theObl(target)} के लिए एक हमलावर ज़्यादा।`,
    ],
    attacked: (move, target) => [
      `${move} ${theObl(target)} के पीछे पड़ता है, और वह गिर जाता है।`,
      `${move} ${theObl(target)} पर हमला करता है, जो जल्दी ही गिर जाता है।`,
    ],
  };
  return (kind, move, pieces) => {
    const [first, second] = pieces;
    if (!first || pieces.length < PRESSURE_PIECES[kind]) return null;
    return sentences[kind](move, first, second ?? first);
  };
}
