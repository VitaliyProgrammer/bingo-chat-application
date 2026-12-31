interface PersonName {
  firstName: string;
  lastName: string | null;
}

export function fullName({ firstName, lastName }: PersonName) {
  return [firstName, lastName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(' ');
}

export function initials(person: PersonName) {
  return initialsOf(fullName(person));
}

const STROKE_LETTERS = new Set(['I', 'І', 'Ї', 'L']);

export function initialsOf(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toLocaleUpperCase('uk'));
  const looksLikeSymbol =
    letters.length === 2 && letters.every((letter) => STROKE_LETTERS.has(letter));
  return looksLikeSymbol ? letters[0] : letters.join('');
}
