import { createContext, useContext, useState, useEffect } from 'react';
import i18n from '../i18n';

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLangState] = useState('ru');
  // Выбранный язык переживает переход по обычной ссылке (например, на политику).
  // Читается после монтирования: серверный HTML всегда русский.
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ascora-lang');
      if (saved === 'kz' || saved === 'en') setLangState(saved);
    } catch { /* хранилище недоступно */ }
  }, []);
  const setLang = (next) => {
    setLangState(next);
    try { localStorage.setItem('ascora-lang', next); } catch { /* не критично */ }
  };
  const t = (key) => i18n[lang]?.[key] ?? key;

  useEffect(() => {
    document.documentElement.lang = lang === 'kz' ? 'kk' : lang;
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export const useLang = () => useContext(LangContext);
