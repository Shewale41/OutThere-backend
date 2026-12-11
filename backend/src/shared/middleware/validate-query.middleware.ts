import type { RequestHandler } from "express";
import type { ZodType } from "zod";

export const validateQuery = (
  schema: ZodType
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        issues: result.error.issues,
      });
    }

    res.locals.validatedQuery = result.data;
    next();
  };
};