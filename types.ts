
export interface Avatar {
  id: string;
  url: string;
  gender: 'male' | 'female';
  name: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export enum AppState {
  SELECTING_UI_LANGUAGE = 'SELECTING_UI_LANGUAGE',
  API_KEY_ENTRY = 'API_KEY_ENTRY',
  SELECTING_AVATAR = 'SELECTING_AVATAR',
  SELECTING_LANGUAGE = 'SELECTING_LANGUAGE',
  CLASS_DETAILS = 'CLASS_DETAILS',
  SETTING_TOPIC = 'SETTING_TOPIC',
  CHATTING = 'CHATTING',
}

export type UILanguage = 'es' | 'en' | 'fr' | 'de';

export interface SessionData {
  className: string;
  classAge: string;
  languageCode: string; // Guardamos el código para localizar el nombre
  topic: string;
  avatarId?: string;
  chatHistory: ChatMessage[];
  uiLanguage: UILanguage;
}

export const EU_LANGUAGES_DATA = [
  { code: 'de-DE', names: { es: 'Alemán', en: 'German', fr: 'Allemand', de: 'Deutsch' } },
  { code: 'bg-BG', names: { es: 'Búlgaro', en: 'Bulgarian', fr: 'Bulgare', de: 'Bulgarisch' } },
  { code: 'ca-ES', names: { es: 'Catalán', en: 'Catalan', fr: 'Catalan', de: 'Katalanisch' } },
  { code: 'cs-CZ', names: { es: 'Checo', en: 'Czech', fr: 'Tchèque', de: 'Tschechisch' } },
  { code: 'hr-HR', names: { es: 'Croata', en: 'Croatian', fr: 'Croate', de: 'Kroatisch' } },
  { code: 'da-DK', names: { es: 'Danés', en: 'Danish', fr: 'Danois', de: 'Dänisch' } },
  { code: 'sk-SK', names: { es: 'Eslovaco', en: 'Slovak', fr: 'Slovaque', de: 'Slowakisch' } },
  { code: 'sl-SI', names: { es: 'Esloveno', en: 'Slovenian', fr: 'Slovène', de: 'Slowenisch' } },
  { code: 'es-ES', names: { es: 'Español', en: 'Spanish', fr: 'Espagnol', de: 'Spanisch' } },
  { code: 'et-EE', names: { es: 'Estonio', en: 'Estonian', fr: 'Estonien', de: 'Estnisch' } },
  { code: 'eu-ES', names: { es: 'Euskera', en: 'Basque', fr: 'Basque', de: 'Baskisch' } },
  { code: 'fi-FI', names: { es: 'Finlandés', en: 'Finnish', fr: 'Finnois', de: 'Finnisch' } },
  { code: 'fr-FR', names: { es: 'Francés', en: 'French', fr: 'Français', de: 'Französisch' } },
  { code: 'gl-ES', names: { es: 'Gallego', en: 'Galician', fr: 'Galicien', de: 'Galicisch' } },
  { code: 'el-GR', names: { es: 'Griego', en: 'Greek', fr: 'Grec', de: 'Griechisch' } },
  { code: 'hu-HU', names: { es: 'Húngaro', en: 'Hungarian', fr: 'Hongrois', de: 'Ungarisch' } },
  { code: 'en-IE', names: { es: 'Inglés', en: 'English', fr: 'Anglais', de: 'Englisch' } },
  { code: 'ga-IE', names: { es: 'Irlandés', en: 'Irish', fr: 'Irlandais', de: 'Irisch' } },
  { code: 'it-IT', names: { es: 'Italiano', en: 'Italian', fr: 'Italien', de: 'Italienisch' } },
  { code: 'lv-LV', names: { es: 'Letón', en: 'Latvian', fr: 'Letton', de: 'Lettisch' } },
  { code: 'lt-LT', names: { es: 'Lituano', en: 'Lithuanian', fr: 'Lituanien', de: 'Litauisch' } },
  { code: 'lb-LU', names: { es: 'Luxemburgués', en: 'Luxembourgish', fr: 'Luxembourgeois', de: 'Luxemburgisch' } },
  { code: 'mt-MT', names: { es: 'Maltés', en: 'Maltese', fr: 'Maltais', de: 'Maltesisch' } },
  { code: 'nl-NL', names: { es: 'Neerlandés', en: 'Dutch', fr: 'Néerlandais', de: 'Niederländisch' } },
  { code: 'pl-PL', names: { es: 'Polaco', en: 'Polish', fr: 'Polonais', de: 'Polnisch' } },
  { code: 'pt-PT', names: { es: 'Portugués', en: 'Portuguese', fr: 'Portugais', de: 'Portugiesisch' } },
  { code: 'ro-RO', names: { es: 'Rumano', en: 'Romanian', fr: 'Roumain', de: 'Rumänisch' } },
  { code: 'sv-SE', names: { es: 'Sueco', en: 'Swedish', fr: 'Suédois', de: 'Schwedisch' } }
];
