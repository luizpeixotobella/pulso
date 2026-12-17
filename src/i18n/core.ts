export const languages = { pt: 'Português', en: 'English', es: 'Español', de: 'Deutsch', fr: 'Français' } as const;
export type Language = keyof typeof languages;
export const locales = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', de: 'de-DE', fr: 'fr-FR' } as const;
export function chooseLanguage(saved?: string, accept = ''): Language {
  const valid = (s: string): s is Language => Object.hasOwn(languages, s);
  if (saved && valid(saved)) return saved;
  const preferences = accept.toLowerCase().split(',').map(entry => {
    const [tag, quality] = entry.trim().split(/;\s*q=/);
    return { code: tag.split('-')[0], weight: Number(quality ?? 1) };
  }).filter(item => item.weight > 0 && item.weight <= 1).sort((a,b) => b.weight - a.weight);
  for (const { code } of preferences) if (valid(code)) return code;
  return 'pt';
}
export type Messages = Record<string, string>;
export function translator(language: Language, messages: Messages) {
  return { language, locale: locales[language], t: (source: string) =>
    Object.hasOwn(messages, source) && messages[source] || source };
}
