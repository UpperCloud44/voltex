// Base error for expected (operational) failures. Thrown in services, rendered by the errorHandler middleware.
export class AppError extends Error {
  constructor(message, { status = 500, code = 'INTERNAL_ERROR', details } = {}) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Ресурс не найден') {
    super(message, { status: 404, code: 'NOT_FOUND' });
  }
}

// details: [{ field, message }] — consumed by the frontend to highlight form fields.
export class ValidationError extends AppError {
  constructor(details, message = 'Проверьте введённые данные') {
    super(message, { status: 422, code: 'VALIDATION_ERROR', details });
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Требуется вход в систему') {
    super(message, { status: 401, code: 'UNAUTHORIZED' });
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'У вас нет прав на это действие') {
    super(message, { status: 403, code: 'FORBIDDEN' });
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Конфликт с существующими данными') {
    super(message, { status: 409, code: 'CONFLICT' });
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = 'Слишком много запросов. Попробуйте позже.') {
    super(message, { status: 429, code: 'RATE_LIMITED' });
  }
}
