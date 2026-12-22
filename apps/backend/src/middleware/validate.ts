import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { ValidationError } from '../utils/errors';

export function validate(schema: ZodSchema, source: 'body' | 'query' | 'params' = 'body') {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = source === 'body' ? req.body : source === 'query' ? req.query : req.params;
      const result = schema.safeParse(data);

      if (!result.success) {
        const errors: Record<string, string[]> = {};
        result.error.issues.forEach((error) => {
          const path = error.path.join('.');
          if (!errors[path]) errors[path] = [];
          errors[path].push(error.message);
        });
        throw new ValidationError(errors);
      }

      if (source === 'body') req.body = result.data;
      else if (source === 'query') req.query = result.data as typeof req.query;
      else req.params = result.data as typeof req.params;

      next();
    } catch (error) {
      next(error);
    }
  };
}
