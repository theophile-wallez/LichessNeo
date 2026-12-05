import { describe, expect, it } from 'vitest';
import { stringLiterals } from './literals.ts';

describe('stringLiterals', () => {
  it('reads each kind of string, a template’s code as a space', () => {
    expect(stringLiterals("a('x', \"y\", `z ${f('w')} v`);")).toEqual(['x', 'y', 'z   v']);
  });

  it('opens none in a comment, and closes none on an escaped quote', () => {
    const source = "// it's a comment\n/* don't */ g('it\\'s', 'b');";
    expect(stringLiterals(source)).toEqual(["it's", 'b']);
  });
});
