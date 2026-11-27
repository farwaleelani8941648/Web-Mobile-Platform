import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "../lib/prisma.js";

const ROLE_FALLBACK = "user";
const ALLOWED_ROLES = new Set(["player", "author", "publisher", "administrator", "user"]);

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET!,
  baseUrl: process.env.BETTER_AUTH_URL!,
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true },
  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
  ],
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: ROLE_FALLBACK,
        input: true,
        expose: true,
      },
    },
  },
  events: {
    async userCreated({ user }: { user: { id: string; email: string; name?: string; role?: string } }) {
      const roleToSet =
        user.role && ALLOWED_ROLES.has(user.role) ? user.role : ROLE_FALLBACK;

      const nameToSet = user.name || user.email.split("@")[0];

      await prisma.user.update({
        where: { id: user.id },
        data: { name: nameToSet, role: roleToSet },
      });

      console.log(`User ${nameToSet} created with role ${roleToSet}`);
    },
  },
});
