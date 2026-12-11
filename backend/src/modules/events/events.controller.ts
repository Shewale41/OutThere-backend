import type { RequestHandler } from "express";

export const createEvent: RequestHandler = (_req, res) => {
  res.status(200).json({});
};