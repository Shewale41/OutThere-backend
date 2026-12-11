import { Router } from "express";
import { register } from "./auth.controller.js";
import { registerSchema } from "./auth.schema.js";
import { validate } from "../../shared/middleware/validate.middleware.js";

const authRouter = Router();

authRouter.post(
  "/register",
  validate(registerSchema),
  register
);

export default authRouter;