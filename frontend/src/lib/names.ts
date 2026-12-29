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

export function initialsOf(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
    .toLocaleUpperCase('uk');
}
