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

export function initials({ firstName, lastName }: PersonName) {
  return [firstName, lastName]
    .map((part) => part?.trim().charAt(0) ?? '')
    .join('')
    .toLocaleUpperCase('uk');
}
