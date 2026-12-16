"use client";
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { languages, locales, translator, type Language, type Messages } from './core';

const Context = createContext(translator('pt', {}));
export function useI18n() { return useContext(Context); }
export function LanguageProvider({ language, messages, children }: {
  language: Language; messages: Messages; children: ReactNode;
}) {
  const value = useMemo(() => translator(language, messages), [language, messages]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
const labels = {pt:'Idioma', en:'Language', es:'Idioma', de:'Sprache', fr:'Langue'};
export function LanguagePicker() {
  const { language } = useI18n();
  return <label style={{display:'inline-flex',alignItems:'center',gap:6,fontSize:'0.9rem'}}>
    {labels[language]}
    <select value={language} style={{width:'auto',padding:'5px 8px'}} onChange={event => {
      document.cookie = `ui-lang=${event.target.value}; Path=/; Max-Age=31536000; SameSite=Lax`;
      window.location.reload();
    }}>
      {Object.entries(languages).map(([code, name]) =>
        <option key={code} value={code} lang={locales[code as Language]}>{name}</option>)}
    </select>
  </label>;
}
