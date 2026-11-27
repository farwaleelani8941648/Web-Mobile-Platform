import { Hono } from "hono";
import prisma from "../lib/prisma.js";
import { auth } from "../lib/auth.js";

const customLogin = new Hono();

customLogin.post("/", async (c) => {
  try {
    const body = await c.req.json();
    const { identifier, password } = body;

    if (!identifier || !password) {
      return c.json({ error: "Identifier and password are required" }, 400);
    }

    // Find user by email or name
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { name: identifier },
        ],
        deleted: false,
        suspended: false,
      },
    });

    if (!user) {
      return c.json({ error: "Invalid credentials" }, 401);
    }

    if (!user.email) {
      return c.json({ error: "User email not found" }, 400);
    }

    // Use better-auth to verify password and create session
    // We'll make an internal request to the auth sign-in endpoint
    const baseUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";
    const signInRequest = new Request(`${baseUrl}/api/auth/sign-in/email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Origin": baseUrl,
        "Cookie": c.req.header("cookie") || "",
      },
      body: JSON.stringify({
        email: user.email,
        password: password,
      }),
    });

    const signInResponse = await auth.handler(signInRequest);
    const responseData = await signInResponse.json();

    if (responseData.error) {
      return c.json({ error: responseData.error.message || "Invalid credentials" }, 401);
    }

    // Copy all set-cookie headers from the auth response
    const setCookieHeader = signInResponse.headers.get("set-cookie");
    if (setCookieHeader) {
      // Handle multiple set-cookie headers
      const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : [setCookieHeader];
      cookies.forEach((cookie) => {
        c.header("set-cookie", cookie);
      });
    }

    return c.json({ 
      success: true, 
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      }
    });
  } catch (error) {
    console.error("Custom login error:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
});

export default customLogin;

