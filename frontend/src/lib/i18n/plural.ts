type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

const rulesByLanguage = new Map<string, Intl.PluralRules>();

export function pluralize(language: string, count: number, forms: PluralForms) {
  let rules = rulesByLanguage.get(language);
  if (!rules) {
    rules = new Intl.PluralRules(language);
    rulesByLanguage.set(language, rules);
  }
  return forms[rules.select(count)] ?? forms.other;
}
