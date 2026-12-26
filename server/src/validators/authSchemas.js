import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Укажите email.' })
    .trim()
    .toLowerCase()
    .email('Введите корректный email.')
    .max(254),
  password: z.string({ required_error: 'Укажите пароль.' }).min(1, 'Укажите пароль.').max(200),
});

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Укажите имя.' })
    .trim()
    .min(2, 'Имя должно быть не короче 2 символов.')
    .max(100, 'Имя не должно быть длиннее 100 символов.'),
  email: z
    .string({ required_error: 'Укажите email.' })
    .trim()
    .toLowerCase()
    .email('Введите корректный email.')
    .max(254),
  password: z
    .string({ required_error: 'Укажите пароль.' })
    .min(8, 'Пароль должен быть не короче 8 символов.')
    .max(200, 'Пароль слишком длинный.'),
});
