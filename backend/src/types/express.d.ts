import type { Types } from "mongoose";

declare global {
  namespace Express {
    interface Request {
      admin?: {
        id: Types.ObjectId;
        email: string;
        name: string;
      };
    }
  }
}

export {};
