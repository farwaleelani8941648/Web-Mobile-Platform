import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Hono } from "hono";
import getUsers from "../../../src/routes/Admin/getUsers.js";
import prisma from "../../../src/lib/prisma.js";
import { auth } from "../../../src/lib/auth.js";

vi.mock("../../../src/lib/prisma", () => ({
  default: {
    user: {
      findMany: vi.fn(),
    },
  },
}));

vi.mock("../../../src/lib/auth", () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
  },
}));

const app = new Hono();
app.route("/users", getUsers);

describe("GET /users", () => {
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
      method: "GET",
    });

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "User not authenticated" });
    expect(prisma.user.findMany).not.toHaveBeenCalled();
  });

  it("should return 403 when user is not an administrator", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "user1",
        role: "player",
      },
    });

    const res = await app.request("/users", {
      method: "GET",
    });

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "Unauthorized" });
    expect(prisma.user.findMany).not.toHaveBeenCalled();
  });

  it("should return empty array when no users exist", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/users", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([]);
    expect(prisma.user.findMany).toHaveBeenCalledWith({
      where: {
        deleted: false,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        suspended: true,
        deleted: true,
        createdAt: true,
        emailVerified: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  });

  it("should return all non-deleted users", async () => {
    const mockUsers = [
      {
        id: "user1",
        name: "Alice",
        email: "alice@example.com",
        role: "player",
        suspended: false,
        deleted: false,
        createdAt: new Date("2024-01-01"),
        emailVerified: true,
      },
      {
        id: "user2",
        name: "Bob",
        email: "bob@example.com",
        role: "author",
        suspended: false,
        deleted: false,
        createdAt: new Date("2024-01-02"),
        emailVerified: false,
      },
    ];

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findMany as any).mockResolvedValueOnce(mockUsers);

    const res = await app.request("/users", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toHaveLength(2);
    expect(json[0].name).toBe("Alice");
    expect(json[0].email).toBe("alice@example.com");
    expect(json[0].role).toBe("player");
    expect(json[1].name).toBe("Bob");
    expect(json[1].email).toBe("bob@example.com");
    expect(json[1].role).toBe("author");
  });

  it("should only return non-deleted users", async () => {
    const mockUsers = [
      {
        id: "user1",
        name: "Active User",
        email: "active@example.com",
        role: "player",
        suspended: false,
        deleted: false,
        createdAt: new Date("2024-01-01"),
        emailVerified: true,
      },
    ];

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findMany as any).mockResolvedValueOnce(mockUsers);

    const res = await app.request("/users", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.user.findMany).toHaveBeenCalledWith({
      where: {
        deleted: false,
      },
      select: expect.any(Object),
      orderBy: {
        createdAt: "desc",
      },
    });
  });

  it("should return users ordered by createdAt descending", async () => {
    const mockUsers = [
      {
        id: "user3",
        name: "Charlie",
        email: "charlie@example.com",
        role: "editor",
        suspended: false,
        deleted: false,
        createdAt: new Date("2024-01-03"),
        emailVerified: true,
      },
      {
        id: "user2",
        name: "Bob",
        email: "bob@example.com",
        role: "author",
        suspended: false,
        deleted: false,
        createdAt: new Date("2024-01-02"),
        emailVerified: true,
      },
      {
        id: "user1",
        name: "Alice",
        email: "alice@example.com",
        role: "player",
        suspended: false,
        deleted: false,
        createdAt: new Date("2024-01-01"),
        emailVerified: true,
      },
    ];

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findMany as any).mockResolvedValueOnce(mockUsers);

    const res = await app.request("/users", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toHaveLength(3);
    expect(json[0].id).toBe("user3");
    expect(json[0].name).toBe("Charlie");
    expect(json[2].id).toBe("user1");
    expect(json[2].name).toBe("Alice");
  });

  it("should return 500 when database error occurs", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.findMany as any).mockRejectedValueOnce(
      new Error("Database connection failed")
    );

    const res = await app.request("/users", {
      method: "GET",
    });

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to fetch users" });
  });
});
