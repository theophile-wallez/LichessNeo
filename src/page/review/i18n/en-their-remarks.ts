import { remarksEn } from './en-remarks.ts';
import type { RemarkPools } from './types.ts';

// The remarks on the opponent's moves, for a reader who played the game: what
// the move means for them, never praise or advice for the opponent. Errors keep
// the reader's pools: the comment never remarks on one (coach/explanation.ts).

export const theirRemarksEn: RemarkPools = {
  ...remarksEn,
  brilliant: [
    'A sound sacrifice from the opponent: tread carefully!',
    'The opponent gives up material, and it works. Stay alert!',
    'A real shot from the opponent: time for your best defense.',
    'Bold, and correct. Look hard at what it threatens.',
  ],
  great: [
    'The opponent finds the only good move: stay sharp.',
    'No slip from the opponent when it mattered.',
    'The opponent doesn’t crack: you’ll need a new idea.',
    'A hard move to find. Your turn to be precise!',
  ],
  best: [
    'The opponent’s best move: your turn to be precise.',
    'A strong move: check what it’s aiming at.',
    'The opponent plays the top move. Stay sharp!',
    'No gift this time: you’ll have to earn it.',
    'Accurate from the opponent: keep your focus.',
    'The opponent doesn’t slip. Neither should you!',
    'A precise move: think twice before you answer.',
  ],
  excellent: [
    'A strong move: no free chances for you.',
    'The opponent keeps it tight. Stay patient.',
    'Nearly the best move: stay careful.',
    'Good play from the opponent: find your best answer.',
    'The opponent stays on track. Your move!',
  ],
  good: [
    'Not the opponent’s most precise: look for your chance.',
    'A little slow from the opponent: can you use the time?',
    'Playable, but it gives you a bit of room.',
    'The opponent plays it safe. Your move!',
  ],
  mate: [
    'Checkmate: the opponent wins this one.',
    'And that’s mate. Next game is yours!',
    'Your king has nowhere to go. Mate.',
  ],
  mating: [
    'The mating net tightens around your king.',
    'The opponent closes in on your king.',
    'Your king is running out of squares.',
    'Mate is coming: look for the longest defense.',
  ],
  castle: [
    'The opponent tucks the king away.',
    'The opponent’s king is safe now: plan around it.',
    'Castled: the opponent’s rooks can connect.',
  ],
  promote: [
    'The opponent gets a new queen. Danger!',
    'Promotion for the opponent: time for your best defense.',
    'That pawn made it all the way. Watch out!',
  ],
  check: [
    'Check! Find the safest square for your king.',
    'A check: you have to answer it first.',
    'The opponent checks: stay calm and look around.',
    'Check, and your king must deal with it.',
  ],
  capture: [
    'The opponent takes: check what’s left hanging.',
    'Material changes hands: count it again.',
    'A capture from the opponent, as expected.',
  ],
  winning: [
    'The opponent is winning now: make it hard for them.',
    'A winning position for the opponent: look for tricks!',
    'The opponent only has to convert. Don’t give up!',
    'Winning for the opponent: stay stubborn.',
  ],
  defending: [
    'The opponent hangs on: keep up the pressure.',
    'In trouble, the opponent resists. Stay patient.',
    'The opponent fights on: no need to rush.',
  ],
};
