import type { Piece } from '#shared/chess/index.ts';
import type { ConceptSentences } from './concept-types.ts';
import { capitalize, isFeminine, owned } from './ru-grammar.ts';
import type { Viewer } from './types.ts';

// The sacrifices with a name, in Russian: the Greek gift, the desperado, the
// exchange sacrifice.

type SacrificeConcepts = Pick<
  ConceptSentences,
  'greekGift' | 'letsGreekGift' | 'desperado' | 'exchangeSacrifice'
>;

export function sacrificesRu(viewer: Viewer): SacrificeConcepts {
  const the = (piece: Piece): string => owned(viewer, piece);
  const theAcc = (piece: Piece): string => owned(viewer, piece, 'acc');
  return {
    greekGift: square => [
      'Греческий дар! Слон берёт на ' + square + ' и обнажает короля.',
      'Классика: жертва слона на ' + square + ', и конь с ферзём подключаются.',
    ],
    letsGreekGift: reply => [
      'Это допускает греческий дар: ' + reply + ', и король обнажён.',
      'Греческий дар в силе: ' + reply + ', затем конь и ферзь идут на короля.',
    ],
    desperado: piece => {
      const fem = isFeminine(piece);
      const doomed = fem ? 'была обречена' : 'был обречён';
      return [
        'Десперадо: ' + the(piece) + ` ${doomed} всё равно, так пусть хоть что-то заберёт.`,
        capitalize(the(piece)) +
          ` дорого продаёт свою жизнь: обречённ${fem ? 'ая' : 'ый'} на своём поле, ${fem ? 'она' : 'он'} забирает что может.`,
      ];
    },
    exchangeSacrifice: piece => [
      'Жертва качества: ладья за ' + theAcc(piece) + ', и позиция того стоит.',
      'Ладья жертвует собой за ' + theAcc(piece) + ': жертва качества, которую одобрит движок.',
    ],
  };
}
