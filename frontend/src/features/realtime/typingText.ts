export function typingText(names: string[]) {
  const firstNames = names.map((name) => name.split(' ')[0] ?? name);
  const [first, second] = firstNames;

  if (!first) {
    return '';
  }
  if (firstNames.length === 1) {
    return `${first} друкує…`;
  }
  if (firstNames.length === 2) {
    return `${first} і ${second} друкують…`;
  }
  return 'Кілька людей друкують…';
}
