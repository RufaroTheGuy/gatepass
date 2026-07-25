import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "security" | "admin" | "ceo";
    } & DefaultSession["user"];
  }
  interface User {
    id: string;
    role: "security" | "admin" | "ceo";
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: "security" | "admin" | "ceo";
  }
}
