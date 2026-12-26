// Коды стран для поля телефона. По умолчанию выбрана Россия (+7).
export const DEFAULT_COUNTRY = 'RU';

export const COUNTRIES = [
  { code: 'RU', name: 'Россия', dial: '7', flag: '🇷🇺' },
  { code: 'BY', name: 'Беларусь', dial: '375', flag: '🇧🇾' },
  { code: 'UA', name: 'Украина', dial: '380', flag: '🇺🇦' },
  { code: 'KZ', name: 'Казахстан', dial: '7', flag: '🇰🇿' },
  { code: 'GB', name: 'Великобритания', dial: '44', flag: '🇬🇧' },
  { code: 'DE', name: 'Германия', dial: '49', flag: '🇩🇪' },
  { code: 'FR', name: 'Франция', dial: '33', flag: '🇫🇷' },
  { code: 'ES', name: 'Испания', dial: '34', flag: '🇪🇸' },
  { code: 'IT', name: 'Италия', dial: '39', flag: '🇮🇹' },
  { code: 'PL', name: 'Польша', dial: '48', flag: '🇵🇱' },
  { code: 'TR', name: 'Турция', dial: '90', flag: '🇹🇷' },
  { code: 'AE', name: 'ОАЭ', dial: '971', flag: '🇦🇪' },
  { code: 'CN', name: 'Китай', dial: '86', flag: '🇨🇳' },
  { code: 'US', name: 'США и Канада', dial: '1', flag: '🇺🇸' },
];

export function findCountry(code) {
  return COUNTRIES.find((c) => c.code === code) || COUNTRIES[0];
}

// Итоговый номер для API: «+» + код страны + национальный номер (только цифры).
export function buildInternationalPhone(countryCode, national = '') {
  return `+${findCountry(countryCode).dial}${national.replace(/\D/g, '')}`;
}
