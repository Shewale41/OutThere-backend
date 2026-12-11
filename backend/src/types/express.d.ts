export {};

declare global {
  namespace Express {
    interface User {
      id: string;
      role: "CUSTOMER" | "ADMIN";
    }

    interface Request {
      user?: User;
    }
  }
}