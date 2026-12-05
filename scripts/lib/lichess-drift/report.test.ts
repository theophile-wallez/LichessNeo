import { describe, expect, it } from 'vitest';
import { needsReview, reportMarkdown } from './report.ts';

const REVIEWED = '2d17a3c311480ba8a37afbe0bbf488bc31563453';

describe('reportMarkdown', () => {
  it('says all is well when nothing is gone and no commit changed our markup', () => {
    const drift = { gone: [], touches: [], reviewed: REVIEWED };
    expect(reportMarkdown(drift)).toBe(
      'Every name our selectors use is still in lila.\n\n' +
        `No lila commit since [2d17a3c311](https://github.com/lichess-org/lila/commit/${REVIEWED}) changes markup we style.`,
    );
    expect(needsReview(drift)).toBe(false);
  });

  it('lists each name gone with our files and lila’s commit, linked', () => {
    const drift = {
      gone: [
        {
          name: 'i5d',
          files: ['a.css', 'b.css', 'c.css', 'd.css'],
          lastChange: '7170e95cab 2026-12-04 update round DOM IDs',
        },
      ],
      touches: null,
      reviewed: REVIEWED,
    };
    expect(reportMarkdown(drift)).toBe(
      '## 1 names our selectors use are gone from lila\n\n' +
        '- `i5d`, in `a.css`, `b.css`, `c.css` and 1 more\n' +
        '  - last in lila: [7170e95cab](https://github.com/lichess-org/lila/commit/7170e95cab) 2026-12-04 update round DOM IDs',
    );
    expect(needsReview(drift)).toBe(true);
  });

  it('lists the commits to review with the names they touch', () => {
    const touches = [{ summary: '7f53447d3b 2026-11-26 restyle', names: ['learn__side'] }];
    const report = reportMarkdown({ gone: [], touches, reviewed: REVIEWED });
    expect(report).toContain('## 1 lila commits since');
    expect(report).toContain(
      '- [7f53447d3b](https://github.com/lichess-org/lila/commit/7f53447d3b) 2026-11-26 restyle: `learn__side`',
    );
    expect(needsReview({ gone: [], touches, reviewed: REVIEWED })).toBe(true);
  });
});
