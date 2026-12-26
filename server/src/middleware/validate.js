import { ValidationError } from '../errors/AppError.js';

// Validates req[source] against a zod schema and replaces it with the parsed (trimmed, normalized) data.
// Returns one error per field, the first message wins.
export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (result.success) {
      req[source] = result.data;
      return next();
    }

    const seen = new Set();
    const details = [];
    for (const issue of result.error.issues) {
      const field = issue.path.join('.') || '_root';
      if (seen.has(field)) continue;
      seen.add(field);
      details.push({ field, message: issue.message });
    }
    return next(new ValidationError(details));
  };
}
