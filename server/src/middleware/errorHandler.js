import { AppError, ConflictError, NotFoundError } from '../errors/AppError.js';
import { logger } from '../utils/logger.js';

// Prisma errors that mean "the database cannot be used right now".
const DB_UNAVAILABLE_CODES = new Set(['P1001', 'P1002', 'P1008', 'P1017', 'P2024']);

// Translates library and driver errors into AppError so the response shape stays consistent.
function normalize(err, req) {
  if (err.type === 'entity.parse.failed') {
    return new AppError('Malformed JSON body', { status: 400, code: 'BAD_JSON' });
  }
  if (err.type === 'entity.too.large') {
    return new AppError('Слишком большой запрос', { status: 413, code: 'PAYLOAD_TOO_LARGE' });
  }
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return new AppError('Файл слишком большой', { status: 413, code: 'FILE_TOO_LARGE' });
    }
    return new AppError('Некорректная загрузка', { status: 400, code: 'BAD_UPLOAD' });
  }
  if (err.name === 'PrismaClientInitializationError' || (err.name === 'PrismaClientKnownRequestError' && DB_UNAVAILABLE_CODES.has(err.code))) {
    logger.error({ reqId: req.id, code: err.code }, 'Database unavailable');
    return new AppError('Сервис временно недоступен. Попробуйте позже.', {
      status: 503,
      code: 'SERVICE_UNAVAILABLE',
    });
  }
  if (err.name === 'PrismaClientKnownRequestError') {
    if (err.code === 'P2025') return new NotFoundError('Запись не найдена');
    if (err.code === 'P2002') return new ConflictError('A record with this value already exists');
    if (err.code === 'P2003') return new ConflictError('Запись связана с другими данными и не может быть удалена');
  }
  return err;
}

// Centralized error handler. Internal details (stack traces, SQL, Prisma messages) go to the log only.
// eslint-disable-next-line no-unused-vars
export function errorHandler(rawErr, req, res, _next) {
  const err = normalize(rawErr, req);
  const isOperational = err instanceof AppError;
  const status = isOperational ? err.status : 500;

  if (!isOperational || status >= 500) {
    logger.error({ err: rawErr, reqId: req.id }, 'Unhandled error');
  }

  res.status(status).json({
    error: {
      code: isOperational ? err.code : 'INTERNAL_ERROR',
      message: isOperational ? err.message : 'Внутренняя ошибка сервера',
      ...(isOperational && err.details ? { details: err.details } : {}),
    },
  });
}
