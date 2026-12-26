import { z } from 'zod';

const REQUEST_STATUSES = ['NEW', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
const SERVICE_ICONS = ['home', 'building', 'helmet', 'plug', 'solar', 'wrench', 'bolt', 'shield'];
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMAGE_PATH_RE = /^\/(uploads|images)\/[\w\-./]+\.(jpg|jpeg|png|webp)$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const slugField = z.string().trim().toLowerCase().regex(SLUG_RE, 'Используйте строчные латинские буквы, цифры и дефисы').min(2).max(64);
// Empty optional slug (sent as null or '') means: generate from the title on create, keep on update.
const optionalSlug = slugField.nullish().transform((v) => v || undefined);

const dateField = z
  .string()
  .regex(DATE_RE, 'Используйте формат ГГГГ-ММ-ДД')
  .refine((d) => !Number.isNaN(Date.parse(d)), 'Некорректная дата');
const orderField = z.coerce.number().int().min(0).max(999);

// ---- Requests ----
export const idParams = z.object({ id: z.string().uuid("Некорректный идентификатор") });

export const requestsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(['createdAt', 'clientName', 'status', 'preferredDate', 'reference']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
  status: z.enum(REQUEST_STATUSES).optional(),
  serviceSlug: z.string().trim().max(64).optional(),
  q: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => (v ? v : undefined)),
});

export const requestStatusSchema = z.object({
  status: z.enum(REQUEST_STATUSES, { errorMap: () => ({ message: 'Неизвестный статус' }) }),
});

// ---- Services ----
const serviceBase = z.object({
  title: z.string().trim().min(2, 'Название должно содержать не менее 2 символов').max(120),
  slug: optionalSlug,
  icon: z.enum(SERVICE_ICONS, { errorMap: () => ({ message: 'Выберите иконку' }) }),
  short: z.string().trim().min(5, 'Краткое описание слишком короткое').max(200),
  description: z.string().trim().min(10, 'Описание слишком короткое').max(2000),
  order: orderField.default(0),
  isPublished: z.boolean().default(true),
});
export const serviceCreateSchema = serviceBase;
export const serviceUpdateSchema = serviceBase.partial();

// ---- Projects ----
const imagePath = z.string().trim().regex(IMAGE_PATH_RE, 'Изображение должно быть загруженным файлом');
const projectBase = z.object({
  title: z.string().trim().min(2).max(160),
  slug: optionalSlug,
  category: z.string().trim().min(2).max(60),
  location: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(2000),
  image: imagePath,
  images: z.array(imagePath).max(20).default([]),
  completedAt: dateField.optional().nullable(),
  order: orderField.default(0),
  isPublished: z.boolean().default(true),
});
export const projectCreateSchema = projectBase;
export const projectUpdateSchema = projectBase.partial();

// ---- Reviews ----
const reviewBase = z.object({
  authorName: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  rating: z.coerce.number().int().min(1).max(5),
  text: z.string().trim().min(10).max(1000),
  publishedOn: dateField,
  isPublished: z.boolean().default(true),
});
export const reviewCreateSchema = reviewBase;
export const reviewUpdateSchema = reviewBase.partial();


// ---- Users and roles (admin only) ----
const ROLES = ['USER', 'MODERATOR', 'ADMIN'];
export const staffCreateSchema = z.object({
  name: z.string().trim().min(2, 'Имя должно быть не короче 2 символов.').max(100),
  email: z.string().trim().toLowerCase().email('Введите корректный email.').max(254),
  password: z.string().min(8, 'Пароль должен быть не короче 8 символов.').max(200),
  role: z.enum(ROLES, { errorMap: () => ({ message: 'Выберите роль.' }) }),
});
export const roleUpdateSchema = z.object({
  role: z.enum(ROLES, { errorMap: () => ({ message: 'Выберите роль.' }) }),
});
export const usersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
