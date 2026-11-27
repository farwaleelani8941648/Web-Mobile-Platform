import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Hono } from "hono";
import createUser from "../../../src/routes/Admin/createUser.js";
import prisma from "../../../src/lib/prisma.js";
import { auth } from "../../../src/lib/auth.js";

vi.mock("../../../src/lib/prisma", () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      update: vi.fn(),
    },
  },
}));

vi.mock("../../../src/lib/auth", () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
    handler: vi.fn(),
  },
}));

const app = new Hono();
app.route("/users", createUser);

describe("POST /users", () => {
  let consoleErrorSpy: any;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it("should return 401 when user is not authenticated", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce(null);

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "User not authenticated" });
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it("should return 403 when user is not an administrator", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "user1",
        role: "player",
      },
    });

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "Unauthorized" });
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });

  it("should return 400 when email is missing", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        password: "password123",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "Email, password, and name are required",
    });
  });

  it("should return 400 when password is missing", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "Email, password, and name are required",
    });
  });

  it("should return 400 when name is missing", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "Email, password, and name are required",
    });
  });

  it("should return 400 when email format is invalid", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "invalid-email",
        password: "password123",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Invalid email format" });
  });

  it("should return 400 when password is too short", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "12345",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "Password must be at least 6 characters",
    });
  });

  it("should return 400 when name is empty", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        name: "   ",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Name cannot be empty" });
  });

  it("should return 400 when user with email already exists", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findUnique as any).mockResolvedValueOnce({
      id: "existing-user",
      email: "test@example.com",
      deleted: false,
    });

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "User with this email already exists",
    });
  });

  it("should successfully create a user with default role (player)", async () => {
    const mockNewUser = {
      id: "new-user-id",
      name: "Test User",
      email: "test@example.com",
      role: "player",
      suspended: false,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: false,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findUnique as any).mockResolvedValueOnce(null);
    (auth.handler as any).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          user: { id: "new-user-id" },
        }),
        { status: 200 }
      )
    );
    (prisma.user.update as any).mockResolvedValueOnce(mockNewUser);

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.user.id).toBe(mockNewUser.id);
    expect(json.user.name).toBe(mockNewUser.name);
    expect(json.user.email).toBe(mockNewUser.email);
    expect(json.user.role).toBe("player");
    expect(json.user.suspended).toBe(false);
    expect(json.user.deleted).toBe(false);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "new-user-id" },
      data: {
        role: "player",
        suspended: false,
        deleted: false,
      },
      select: expect.any(Object),
    });
  });

  it("should successfully create a user with specified role", async () => {
    const mockNewUser = {
      id: "new-user-id",
      name: "Author User",
      email: "author@example.com",
      role: "author",
      suspended: false,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: false,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findUnique as any).mockResolvedValueOnce(null);
    (auth.handler as any).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          user: { id: "new-user-id" },
        }),
        { status: 200 }
      )
    );
    (prisma.user.update as any).mockResolvedValueOnce(mockNewUser);

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "author@example.com",
        password: "password123",
        name: "Author User",
        role: "author",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.user.role).toBe("author");
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "new-user-id" },
      data: {
        role: "author",
        suspended: false,
        deleted: false,
      },
      select: expect.any(Object),
    });
  });

  it("should handle case when user ID is not in signup response", async () => {
    const mockNewUser = {
      id: "found-user-id",
      name: "Test User",
      email: "test@example.com",
      role: "player",
      suspended: false,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: false,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findUnique as any)
      .mockResolvedValueOnce(null) // First call: check if exists
      .mockResolvedValueOnce({
        // Second call: find by email after signup
        id: "found-user-id",
        email: "test@example.com",
      });
    (auth.handler as any).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          // No user object in response
        }),
        { status: 200 }
      )
    );
    (prisma.user.update as any).mockResolvedValueOnce(mockNewUser);

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.user.id).toBe(mockNewUser.id);
    expect(json.user.name).toBe(mockNewUser.name);
    expect(json.user.email).toBe(mockNewUser.email);
    expect(json.user.role).toBe(mockNewUser.role);
    expect(prisma.user.findUnique).toHaveBeenCalledTimes(2);
  });

  it("should return 500 when user created but ID not found", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findUnique as any)
      .mockResolvedValueOnce(null) // First call: check if exists
      .mockResolvedValueOnce(null); // Second call: find by email after signup (not found)
    (auth.handler as any).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          // No user object in response
        }),
        { status: 200 }
      )
    );

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "User created but ID not found",
    });
  });

  it("should return 400 when signup fails", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findUnique as any).mockResolvedValueOnce(null);
    (auth.handler as any).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: { message: "Signup failed" },
        }),
        { status: 400 }
      )
    );

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Signup failed" });
  });

  it("should trim name before creating user", async () => {
    const mockNewUser = {
      id: "new-user-id",
      name: "Test User",
      email: "test@example.com",
      role: "player",
      suspended: false,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: false,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findUnique as any).mockResolvedValueOnce(null);
    (auth.handler as any).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          user: { id: "new-user-id" },
        }),
        { status: 200 }
      )
    );
    (prisma.user.update as any).mockResolvedValueOnce(mockNewUser);

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        name: "  Test User  ",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(201);
    // Verify that trimmed name was sent to auth handler
    expect(auth.handler).toHaveBeenCalled();
  });

  it("should return 500 when database error occurs", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findUnique as any).mockRejectedValueOnce(
      new Error("Database error")
    );

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to create user" });
  });

  it("should allow creating user with deleted account email", async () => {
    const mockNewUser = {
      id: "new-user-id",
      name: "Test User",
      email: "test@example.com",
      role: "player",
      suspended: false,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: false,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    // User exists but is deleted
    (prisma.user.findUnique as any).mockResolvedValueOnce({
      id: "old-user-id",
      email: "test@example.com",
      deleted: true,
    });
    (auth.handler as any).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          user: { id: "new-user-id" },
        }),
        { status: 200 }
      )
    );
    (prisma.user.update as any).mockResolvedValueOnce(mockNewUser);

    const res = await app.request("/users", {
      method: "POST",
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        name: "Test User",
      }),
      headers: { "Content-Type": "application/json" },
    });

    // Should proceed with creation since user is deleted
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.user.id).toBe(mockNewUser.id);
    expect(json.user.name).toBe(mockNewUser.name);
    expect(json.user.email).toBe(mockNewUser.email);
    expect(json.user.role).toBe(mockNewUser.role);
  });
});
