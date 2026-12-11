import { Router } from "express";
import { register } from "./auth.controller.js";
import { registerSchema } from "./auth.schema.js";
import { validate } from "../../shared/middleware/validate.middleware.js";
import { login } from "./auth.controller.js";
import { loginSchema } from "./auth.schema.js";

const authRouter = Router();

authRouter.post(
  "/register",
  validate(registerSchema),
  register
);

authRouter.post(
  "/login",
  validate(loginSchema),
  login
);

export default authRouter;