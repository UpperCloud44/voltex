import { DEFAULT_COUNTRY } from '../data/countries.js';

// Проверки формы зеркалируют серверные правила. Источник истины — сервер.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Национальный номер без кода страны: 6–12 цифр; пробелы, дефисы и скобки игнорируются.
export function normalizePhone(value = '') {
  return value.replace(/[\s\-()]/g, '');
}
export function isValidNationalPhone(value = '') {
  return /^\d{6,12}$/.test(normalizePhone(value));
}

export function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const EMPTY_QUOTE = {
  clientName: '',
  email: '',
  phoneCountry: DEFAULT_COUNTRY,
  phone: '',
  serviceType: '',
  address: '',
  description: '',
  preferredDate: '',
  consentGiven: false,
  website: '', // honeypot: должно оставаться пустым
};

// serviceSlugs: список активных услуг из API. Если не передан, проверяется только наличие значения.
export function validateQuote(values, serviceSlugs) {
  const errors = {};
  const name = values.clientName.trim();

  if (name.length < 2) errors.clientName = 'Введите имя (не менее 2 символов).';
  else if (name.length > 100) errors.clientName = 'Имя не должно быть длиннее 100 символов.';

  if (!values.email.trim()) errors.email = 'Укажите email.';
  else if (!EMAIL_RE.test(values.email.trim()) || values.email.length > 254) errors.email = 'Введите корректный email.';

  if (!values.phone.trim()) errors.phone = 'Укажите телефон.';
  else if (!isValidNationalPhone(values.phone)) errors.phone = 'Введите номер от 6 до 12 цифр, без кода страны.';

  if (!values.serviceType) errors.serviceType = 'Выберите услугу.';
  else if (serviceSlugs && !serviceSlugs.includes(values.serviceType)) errors.serviceType = 'Неизвестная услуга.';

  const address = values.address.trim();
  if (address.length < 5) errors.address = 'Укажите адрес объекта (не менее 5 символов).';
  else if (address.length > 255) errors.address = 'Адрес не должен быть длиннее 255 символов.';

  const description = values.description.trim();
  if (description.length < 10) errors.description = 'Опишите проблему или проект (не менее 10 символов).';
  else if (description.length > 2000) errors.description = 'Описание не должно быть длиннее 2000 символов.';

  if (values.preferredDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.preferredDate)) errors.preferredDate = 'Некорректная дата.';
    else if (values.preferredDate < todayIso()) errors.preferredDate = 'Желаемая дата не может быть в прошлом.';
  }

  if (!values.consentGiven) errors.consentGiven = 'Нужно ваше согласие на обработку персональных данных.';

  return errors;
}
