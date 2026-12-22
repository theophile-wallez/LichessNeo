import { describe, expect, it } from 'vitest';
import { carImage } from './racer-car.ts';

const PAGE = 'https://lichess.org/racer/AbCd1234';

describe("the race's vehicle tile", () => {
  it("takes the car's file, without the fragment the <use> points at", () => {
    expect(carImage('https://lichess.org/assets/hashed/car-1.76cc.svg#icon', PAGE)).toBe(
      'url("https://lichess.org/assets/hashed/car-1.76cc.svg")',
    );
    expect(carImage('/assets/hashed/car-0.77a0.svg#icon', PAGE)).toBe(
      'url("https://lichess.org/assets/hashed/car-0.77a0.svg")',
    );
  });

  it("draws nothing without a car, or from another site, which a mask couldn't load", () => {
    expect(carImage(null, PAGE)).toBeNull();
    expect(carImage('', PAGE)).toBeNull();
    expect(carImage('https://example.com/car.svg#icon', PAGE)).toBeNull();
  });

  it('keeps quotes out of the CSS it writes', () => {
    expect(carImage('/assets/car".svg', PAGE)).toBe('url("https://lichess.org/assets/car%22.svg")');
  });
});
