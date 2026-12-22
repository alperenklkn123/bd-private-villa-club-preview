/** Every site language in one place: add one here, then its dictionary in LangContext.tsx. */
export type Lang = 'tr' | 'en' | 'de' | 'ru'

export const LANGS: { lang: Lang; name: string; locale: string }[] = [
  { lang: 'tr', name: 'Türkçe', locale: 'tr-TR' },
  { lang: 'en', name: 'English', locale: 'en-GB' },
  { lang: 'de', name: 'Deutsch', locale: 'de-DE' },
  { lang: 'ru', name: 'Русский', locale: 'ru-RU' },
]

export const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.lang === v)

/** Locale for Intl date formatting. */
export const localeOf = (lang: Lang) => LANGS.find((l) => l.lang === lang)?.locale ?? 'tr-TR'
