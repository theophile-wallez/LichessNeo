import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { queryAll } from '#shared/dom.ts';

// A masters game's row as lila draws it, before and after cd96072 classed the players cell.
const row = (playersCell: string): string => `<div class="explorer-box"><table class="games"><tbody>
  <tr data-id="zEaZZlau"><td class="game-rating"><div>2816</div><div>2839</div></td>
  <td${playersCell}><div><span class="utitle">GM&nbsp;</span>Nakamura, Hi</div><div>Carlsen, M.</div></td>
  <td><result class="black">0-1</result></td><td class="game-date">2025-10</td></tr>
</tbody></table></div>`;

afterEach(() => {
  document.head.replaceChildren();
  document.body.replaceChildren();
});

describe('the explorer’s games', () => {
  it.each(['', ' class="game-players"'])('draws each player in bold (cell%s)', playersCell => {
    const sheet = document.createElement('style');
    sheet.textContent = readFileSync(join(import.meta.dirname, 'moves-and-games.css'), 'utf8');
    document.head.append(sheet);
    document.body.innerHTML = row(playersCell);
    const players = queryAll(document, '.games tbody td:nth-child(2) > div', HTMLElement);
    expect(players.map(player => getComputedStyle(player).fontWeight)).toEqual(['600', '600']);
  });

  it('leaves the ratings alone', () => {
    const sheet = document.createElement('style');
    sheet.textContent = readFileSync(join(import.meta.dirname, 'moves-and-games.css'), 'utf8');
    document.head.append(sheet);
    document.body.innerHTML = row(' class="game-players"');
    const ratings = queryAll(document, '.games td.game-rating > div', HTMLElement);
    expect(ratings.map(rating => getComputedStyle(rating).fontWeight)).not.toContain('600');
  });
});
