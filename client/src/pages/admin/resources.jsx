import { REQUEST_STATUSES } from '../../components/admin/StatusBadge.jsx';

const ICON_OPTIONS = ['home', 'building', 'helmet', 'plug', 'solar', 'wrench', 'bolt', 'shield'].map((v) => ({ value: v, label: v }));
const RATING_OPTIONS = [5, 4, 3, 2, 1].map((v) => ({ value: String(v), label: `${v} ★` }));
const TRUNC = 'max-w-xs truncate text-text-muted';

export const SERVICE_CONFIG = {
  title: 'Услуги',
  description: 'Услуги показываются на главной, на странице услуг и в форме заявки.',
  newLabel: 'Добавить услугу',
  emptyText: 'Услуг пока нет. Добавьте первую.',
  columns: [
    { key: 'order', label: 'Порядок', className: 'w-16' },
    { key: 'title', label: 'Название', render: (r) => <span className="text-text">{r.title}</span> },
    { key: 'slug', label: 'Slug', className: 'text-text-muted' },
    { key: 'short', label: 'Summary', className: TRUNC },
    { key: 'isPublished', label: 'Опубликовано', render: (r) => (r.isPublished ? 'Да' : 'Скрыто') },
  ],
  fields: [
    { name: 'title', label: 'Название', type: 'text', required: true },
    { name: 'slug', label: 'Slug', type: 'text', optional: true, placeholder: 'Создаётся из названия, если пусто', help: 'Строчные латинские буквы, цифры и дефисы.' },
    { name: 'icon', label: 'Иконка', type: 'select', required: true, options: ICON_OPTIONS, default: 'bolt' },
    { name: 'order', label: 'Порядок', type: 'number', min: 0, max: 999, default: 0 },
    { name: 'short', label: 'Краткое описание', type: 'text', required: true, wide: true },
    { name: 'description', label: 'Описание', type: 'textarea', required: true, wide: true },
    { name: 'isPublished', label: 'Опубликовать на сайте', type: 'checkbox', default: true, wide: true },
  ],
};

export const PROJECT_CONFIG = {
  title: 'Проекты',
  description: 'Проекты портфолио. Изображения загружаются сюда и хранятся на сервере.',
  newLabel: 'Добавить проект',
  emptyText: 'Проектов пока нет. Добавьте первый.',
  columns: [
    { key: 'title', label: 'Название', render: (r) => <span className="text-text">{r.title}</span> },
    { key: 'category', label: 'Категория' },
    { key: 'location', label: 'Местоположение', className: 'text-text-muted' },
    { key: 'completedAt', label: 'Завершён', render: (r) => (r.completedAt ? r.completedAt.slice(0, 10) : '—') },
    { key: 'isPublished', label: 'Опубликовано', render: (r) => (r.isPublished ? 'Да' : 'Скрыто') },
  ],
  fields: [
    { name: 'title', label: 'Название', type: 'text', required: true },
    { name: 'slug', label: 'Slug', type: 'text', optional: true, placeholder: 'Создаётся из названия, если пусто' },
    { name: 'category', label: 'Категория', type: 'text', required: true, placeholder: 'Для дома, коммерческие, зарядные станции…' },
    { name: 'location', label: 'Местоположение', type: 'text', required: true, placeholder: 'Жилой дом, Лондон' },
    { name: 'completedAt', label: 'Дата завершения', type: 'date', optional: true },
    { name: 'order', label: 'Порядок', type: 'number', min: 0, max: 999, default: 0 },
    { name: 'image', label: 'Главное фото', type: 'image', required: true, wide: true },
    { name: 'description', label: 'Описание', type: 'textarea', required: true, wide: true },
    { name: 'isPublished', label: 'Опубликовать на сайте', type: 'checkbox', default: true, wide: true },
  ],
};

export const REVIEW_CONFIG = {
  title: 'Отзывы',
  description: 'Отзывы клиентов с оценкой и датой публикации.',
  newLabel: 'Добавить отзыв',
  emptyText: 'Отзывов пока нет. Добавьте первый.',
  columns: [
    { key: 'authorName', label: 'Author', render: (r) => <span className="text-text">{r.authorName}</span> },
    { key: 'city', label: 'Город' },
    { key: 'rating', label: 'Оценка', render: (r) => `${r.rating} ★` },
    { key: 'text', label: 'Text', className: TRUNC },
    { key: 'publishedOn', label: 'Дата', render: (r) => r.publishedOn.slice(0, 10) },
    { key: 'isPublished', label: 'Опубликовано', render: (r) => (r.isPublished ? 'Да' : 'Скрыто') },
  ],
  fields: [
    { name: 'authorName', label: 'Имя автора', type: 'text', required: true },
    { name: 'city', label: 'Город', type: 'text', required: true },
    { name: 'rating', label: 'Оценка', type: 'select', required: true, options: RATING_OPTIONS, default: '5' },
    { name: 'publishedOn', label: 'Дата публикации', type: 'date', required: true },
    { name: 'text', label: 'Текст отзыва', type: 'textarea', required: true, wide: true },
    { name: 'isPublished', label: 'Опубликовать на сайте', type: 'checkbox', default: true, wide: true },
  ],
};

export const REQUEST_STATUS_OPTIONS = REQUEST_STATUSES;
