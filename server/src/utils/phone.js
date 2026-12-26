// Международный формат (E.164): знак «+», код страны и номер, всего 7–15 цифр.
// Пробелы, дефисы и скобки перед проверкой удаляются.
export function normalizePhone(value = '') {
  return value.replace(/[\s\-()]/g, '');
}

export function isValidPhone(value = '') {
  return /^\+[1-9]\d{6,14}$/.test(normalizePhone(value));
}
