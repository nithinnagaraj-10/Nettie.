/** Languages offered in the AI tools. Shared by client and server. */
export interface Language {
  code: string;
  name: string;
  /** Name in the language itself, shown next to the English name. */
  native: string;
  rtl?: boolean;
  /** Group label for the picker. */
  group: "Indian" | "World";
}

const LANGUAGE_LIST: Language[] = [
  // All 22 scheduled languages of India (+ English, widely used in India)
  { code: "en", name: "English", native: "English", group: "World" },
  { code: "hi", name: "Hindi", native: "हिन्दी", group: "Indian" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", group: "Indian" },
  { code: "ta", name: "Tamil", native: "தமிழ்", group: "Indian" },
  { code: "te", name: "Telugu", native: "తెలుగు", group: "Indian" },
  { code: "ml", name: "Malayalam", native: "മലയാളം", group: "Indian" },
  { code: "mr", name: "Marathi", native: "मराठी", group: "Indian" },
  { code: "bn", name: "Bengali", native: "বাংলা", group: "Indian" },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી", group: "Indian" },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", group: "Indian" },
  { code: "or", name: "Odia", native: "ଓଡ଼ିଆ", group: "Indian" },
  { code: "as", name: "Assamese", native: "অসমীয়া", group: "Indian" },
  { code: "ur", name: "Urdu", native: "اردو", rtl: true, group: "Indian" },
  { code: "sa", name: "Sanskrit", native: "संस्कृतम्", group: "Indian" },
  { code: "ne", name: "Nepali", native: "नेपाली", group: "Indian" },
  { code: "kok", name: "Konkani", native: "कोंकणी", group: "Indian" },
  { code: "mai", name: "Maithili", native: "मैथिली", group: "Indian" },
  { code: "sd", name: "Sindhi", native: "سنڌي", rtl: true, group: "Indian" },
  { code: "ks", name: "Kashmiri", native: "کٲشُر", rtl: true, group: "Indian" },
  { code: "doi", name: "Dogri", native: "डोगरी", group: "Indian" },
  { code: "mni", name: "Manipuri (Meitei)", native: "ꯃꯤꯇꯩꯂꯣꯟ", group: "Indian" },
  { code: "sat", name: "Santali", native: "ᱥᱟᱱᱛᱟᱲᱤ", group: "Indian" },
  { code: "brx", name: "Bodo", native: "बड़ो", group: "Indian" },
  { code: "tcy", name: "Tulu", native: "ತುಳು", group: "Indian" },
  // World
  { code: "es", name: "Spanish", native: "Español", group: "World" },
  { code: "fr", name: "French", native: "Français", group: "World" },
  { code: "de", name: "German", native: "Deutsch", group: "World" },
  { code: "pt", name: "Portuguese", native: "Português", group: "World" },
  { code: "it", name: "Italian", native: "Italiano", group: "World" },
  { code: "nl", name: "Dutch", native: "Nederlands", group: "World" },
  { code: "ru", name: "Russian", native: "Русский", group: "World" },
  { code: "uk", name: "Ukrainian", native: "Українська", group: "World" },
  { code: "pl", name: "Polish", native: "Polski", group: "World" },
  { code: "tr", name: "Turkish", native: "Türkçe", group: "World" },
  { code: "ar", name: "Arabic", native: "العربية", rtl: true, group: "World" },
  { code: "fa", name: "Persian", native: "فارسی", rtl: true, group: "World" },
  { code: "he", name: "Hebrew", native: "עברית", rtl: true, group: "World" },
  { code: "zh-Hans", name: "Chinese (Simplified)", native: "简体中文", group: "World" },
  { code: "zh-Hant", name: "Chinese (Traditional)", native: "繁體中文", group: "World" },
  { code: "ja", name: "Japanese", native: "日本語", group: "World" },
  { code: "ko", name: "Korean", native: "한국어", group: "World" },
  { code: "th", name: "Thai", native: "ไทย", group: "World" },
  { code: "vi", name: "Vietnamese", native: "Tiếng Việt", group: "World" },
  { code: "id", name: "Indonesian", native: "Bahasa Indonesia", group: "World" },
  { code: "ms", name: "Malay", native: "Bahasa Melayu", group: "World" },
  { code: "fil", name: "Filipino", native: "Filipino", group: "World" },
  { code: "si", name: "Sinhala", native: "සිංහල", group: "World" },
  { code: "my", name: "Burmese", native: "မြန်မာ", group: "World" },
  { code: "km", name: "Khmer", native: "ខ្មែរ", group: "World" },
  { code: "sw", name: "Swahili", native: "Kiswahili", group: "World" },
  { code: "am", name: "Amharic", native: "አማርኛ", group: "World" },
  { code: "el", name: "Greek", native: "Ελληνικά", group: "World" },
  { code: "cs", name: "Czech", native: "Čeština", group: "World" },
  { code: "ro", name: "Romanian", native: "Română", group: "World" },
  { code: "hu", name: "Hungarian", native: "Magyar", group: "World" },
  { code: "sv", name: "Swedish", native: "Svenska", group: "World" },
  { code: "no", name: "Norwegian", native: "Norsk", group: "World" },
  { code: "da", name: "Danish", native: "Dansk", group: "World" },
  { code: "fi", name: "Finnish", native: "Suomi", group: "World" },
]

// English first, then alphabetical.
export const LANGUAGES: Language[] = [...LANGUAGE_LIST].sort((a, b) => (a.code === "en" ? -1 : b.code === "en" ? 1 : a.name.localeCompare(b.name)));

export const LANGUAGE_BY_CODE = new Map(LANGUAGES.map((l) => [l.code, l]));

export function languageName(code: string | undefined | null): string {
  if (!code) return "Unknown";
  return LANGUAGE_BY_CODE.get(code)?.name ?? code;
}

export function isSupportedLanguage(code: unknown): code is string {
  return typeof code === "string" && LANGUAGE_BY_CODE.has(code);
}

/** Best guess at the visitor's language from the browser, falling back to English. */
export function guessUserLanguage(): string {
  if (typeof navigator === "undefined") return "en";
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag.split("-")[0].toLowerCase();
    if (tag.toLowerCase().startsWith("zh")) return /tw|hk|hant/i.test(tag) ? "zh-Hant" : "zh-Hans";
    if (LANGUAGE_BY_CODE.has(base)) return base;
  }
  return "en";
}
