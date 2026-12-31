import { describe, expect, it } from 'vitest';
import { fullName, initials, initialsOf } from './names';

describe('fullName', () => {
  it('joins the first and last name', () => {
    expect(fullName({ firstName: 'Віталій', lastName: 'Петренко' })).toBe('Віталій Петренко');
  });

  it('shows only the first name when there is no last name', () => {
    expect(fullName({ firstName: 'Віталій', lastName: null })).toBe('Віталій');
  });
});

describe('initials', () => {
  it('takes the first letter of each name in upper case', () => {
    expect(initials({ firstName: 'віталій', lastName: 'петренко' })).toBe('ВП');
  });

  it('uses one letter when there is no last name', () => {
    expect(initials({ firstName: 'Віталій', lastName: null })).toBe('В');
  });
});

describe('initialsOf', () => {
  it('takes the first letters of the first two words', () => {
    expect(initialsOf('Java Kyiv 2026')).toBe('JK');
  });

  it('works with one word and extra spaces', () => {
    expect(initialsOf('  нотатки ')).toBe('Н');
  });

  it('keeps one letter when two strokes would look like a pause sign', () => {
    expect(initialsOf('Іван Іванов')).toBe('І');
    expect(initialsOf('Ihor Ilchenko')).toBe('I');
  });

  it('keeps both letters when only one of them is a stroke', () => {
    expect(initialsOf('Іван Петренко')).toBe('ІП');
  });
});
