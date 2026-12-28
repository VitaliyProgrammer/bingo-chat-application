import { describe, expect, it } from 'vitest';
import { fullName, initials } from './names';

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
