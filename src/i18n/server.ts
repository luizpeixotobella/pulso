import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { chooseLanguage, translator, type Messages } from './core';

const catalogs = {
  en: () => import('./en.json'), es: () => import('./es.json'),
  de: () => import('./de.json'), fr: () => import('./fr.json'),
};
export const getI18n = cache(async () => {
  const saved = (await cookies()).get('ui-lang')?.value;
  const language = chooseLanguage(saved, (await headers()).get('accept-language') ?? '');
  const messages: Messages = language === 'pt' ? {} : (await catalogs[language]()).default;
  return { ...translator(language, messages), clientMessages: language === 'pt' ? {} : Object.fromEntries(clientKeys.map(key => [key, messages[key] ?? key])) };
});
import clientKeys from './client-keys.json';
