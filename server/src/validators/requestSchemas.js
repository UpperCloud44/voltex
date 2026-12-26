import { z } from 'zod';
import { isValidPhone, normalizePhone } from '../utils/phone.js';

const todayIso = () => new Date().toISOString().slice(0, 10);

// Public quote request. Mirrors the frontend rules in client/src/utils/validators.js.
export const createRequestSchema = z.object({
  clientName: z
    .string({ required_error: 'Введите имя (не менее 2 символов).' })
    .trim()
    .min(2, 'Введите имя (не менее 2 символов).')
    .max(100, 'Имя не должно быть длиннее 100 символов.'),

  email: z
    .string({ required_error: 'Укажите email.' })
    .trim()
    .toLowerCase()
    .max(254, 'Email не должен быть длиннее 254 символов.')
    .email('Введите корректный email.'),

  phone: z
    .string({ required_error: 'Укажите телефон.' })
    .trim()
    .min(1, 'Укажите телефон.')
    .refine(isValidPhone, 'Введите номер в международном формате, например +7 999 123-45-67.')
    .transform(normalizePhone),

  // Must match an active service slug; checked against the catalogue in the service layer.
  serviceType: z
    .string({ required_error: 'Выберите услугу.' })
    .trim()
    .min(1, 'Выберите услугу.')
    .max(64),

  address: z
    .string({ required_error: 'Укажите адрес объекта.' })
    .trim()
    .min(5, 'Укажите адрес объекта (не менее 5 символов).')
    .max(255, 'Адрес не должен быть длиннее 255 символов.'),

  description: z
    .string({ required_error: 'Опишите проблему или проект.' })
    .trim()
    .min(10, 'Опишите проблему или проект (не менее 10 символов).')
    .max(2000, 'Описание не должно быть длиннее 2000 символов.'),

  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Некорректная дата.')
    .refine((d) => !Number.isNaN(Date.parse(d)), 'Некорректная дата.')
    .refine((d) => d >= todayIso(), 'Желаемая дата не может быть в прошлом.')
    .optional(),

  consentGiven: z.literal(true, {
    errorMap: () => ({ message: 'Нужно ваше согласие на обработку персональных данных.' }),
  }),

  // Honeypot: real users never fill this field.
  website: z.string().max(200).optional(),
});
