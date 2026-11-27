import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Hono } from "hono";
import updateUser from "../../../src/routes/Admin/updateUser.js";
import prisma from "../../../src/lib/prisma.js";
import { auth } from "../../../src/lib/auth.js";

vi.mock("../../../src/lib/prisma", () => ({
  default: {
    user: {
      update: vi.fn(),
    },
    session: {
      deleteMany: vi.fn(),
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
app.route("/users", updateUser);

describe("PATCH /users/:userId", () => {
  let consoleErrorSpy: any;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  // Authentication and Authorization Tests
  it("should return 401 when user is not authenticated", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce(null);

    const res = await app.request("/users/user123", {
      method: "PATCH",
      body: JSON.stringify({ role: "author" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "User not authenticated" });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("should return 403 when user is not an administrator", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "user1",
        role: "player",
      },
    });

    const res = await app.request("/users/user123", {
      method: "PATCH",
      body: JSON.stringify({ role: "author" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "Unauthorized" });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("should return 400 when trying to modify yourself", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });

    const res = await app.request("/users/admin1", {
      method: "PATCH",
      body: JSON.stringify({ role: "player" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Cannot modify yourself" });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  // Role Update Tests
  it("should return 400 when role is invalid", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });

    const res = await app.request("/users/user123", {
      method: "PATCH",
      body: JSON.stringify({ role: "invalid_role" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "Invalid role. Must be one of: player, author, editor, administrator",
    });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("should successfully update user role to player", async () => {
    const mockUpdatedUser = {
      id: "user1",
      name: "Test User",
      email: "test@example.com",
      role: "player",
      suspended: false,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: true,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockUpdatedUser);

    const res = await app.request("/users/user1", {
      method: "PATCH",
      body: JSON.stringify({ role: "player" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.user.role).toBe("player");
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user1" },
      data: { role: "player" },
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
    });
  });

  it("should successfully update user role to author", async () => {
    const mockUpdatedUser = {
      id: "user1",
      name: "Test User",
      email: "test@example.com",
      role: "author",
      suspended: false,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: true,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockUpdatedUser);

    const res = await app.request("/users/user1", {
      method: "PATCH",
      body: JSON.stringify({ role: "author" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.user.role).toBe("author");
  });

  it("should successfully update user role to editor", async () => {
    const mockUpdatedUser = {
      id: "user1",
      name: "Test User",
      email: "test@example.com",
      role: "editor",
      suspended: false,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: true,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockUpdatedUser);

    const res = await app.request("/users/user1", {
      method: "PATCH",
      body: JSON.stringify({ role: "editor" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.user.role).toBe("editor");
  });

  it("should successfully update user role to administrator", async () => {
    const mockUpdatedUser = {
      id: "user1",
      name: "Test User",
      email: "test@example.com",
      role: "administrator",
      suspended: false,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: true,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockUpdatedUser);

    const res = await app.request("/users/user1", {
      method: "PATCH",
      body: JSON.stringify({ role: "administrator" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.user.role).toBe("administrator");
  });

  // Suspension Tests
  it("should return 400 when suspended is not a boolean", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });

    const res = await app.request("/users/user123", {
      method: "PATCH",
      body: JSON.stringify({ suspended: "true" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Suspended must be a boolean" });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("should successfully suspend a user", async () => {
    const mockSuspendedUser = {
      id: "user1",
      name: "Test User",
      email: "test@example.com",
      role: "player",
      suspended: true,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: true,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockSuspendedUser);
    (prisma.session.deleteMany as any).mockResolvedValueOnce({ count: 3 });

    const res = await app.request("/users/user1", {
      method: "PATCH",
      body: JSON.stringify({ suspended: true }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.user.suspended).toBe(true);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user1" },
      data: { suspended: true },
      select: expect.any(Object),
    });
    expect(prisma.session.deleteMany).toHaveBeenCalledWith({
      where: { userId: "user1" },
    });
  });

  it("should successfully unsuspend a user", async () => {
    const mockUnsuspendedUser = {
      id: "user1",
      name: "Test User",
      email: "test@example.com",
      role: "player",
      suspended: false,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: true,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockUnsuspendedUser);

    const res = await app.request("/users/user1", {
      method: "PATCH",
      body: JSON.stringify({ suspended: false }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.user.suspended).toBe(false);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user1" },
      data: { suspended: false },
      select: expect.any(Object),
    });
    // Should not delete sessions when unsuspending
    expect(prisma.session.deleteMany).not.toHaveBeenCalled();
  });

  it("should delete sessions when suspending but not when unsuspending", async () => {
    const mockUser = {
      id: "user1",
      name: "Test User",
      email: "test@example.com",
      role: "player",
      suspended: true,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: true,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockUser);
    (prisma.session.deleteMany as any).mockResolvedValueOnce({ count: 2 });

    // Test suspending
    const suspendRes = await app.request("/users/user1", {
      method: "PATCH",
      body: JSON.stringify({ suspended: true }),
      headers: { "Content-Type": "application/json" },
    });

    expect(suspendRes.status).toBe(200);
    expect(prisma.session.deleteMany).toHaveBeenCalledWith({
      where: { userId: "user1" },
    });

    vi.clearAllMocks();
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce({
      ...mockUser,
      suspended: false,
    });

    // Test unsuspending
    const unsuspendRes = await app.request("/users/user1", {
      method: "PATCH",
      body: JSON.stringify({ suspended: false }),
      headers: { "Content-Type": "application/json" },
    });

    expect(unsuspendRes.status).toBe(200);
    expect(prisma.session.deleteMany).not.toHaveBeenCalled();
  });

  // Combined Update Tests
  it("should return 400 when no fields are provided", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });

    const res = await app.request("/users/user123", {
      method: "PATCH",
      body: JSON.stringify({}),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "At least one field (role or suspended) must be provided",
    });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("should successfully update both role and suspended status", async () => {
    const mockUpdatedUser = {
      id: "user1",
      name: "Test User",
      email: "test@example.com",
      role: "author",
      suspended: true,
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: true,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockUpdatedUser);
    (prisma.session.deleteMany as any).mockResolvedValueOnce({ count: 2 });

    const res = await app.request("/users/user1", {
      method: "PATCH",
      body: JSON.stringify({ role: "author", suspended: true }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.user.role).toBe("author");
    expect(json.user.suspended).toBe(true);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user1" },
      data: { role: "author", suspended: true },
      select: expect.any(Object),
    });
    expect(prisma.session.deleteMany).toHaveBeenCalledWith({
      where: { userId: "user1" },
    });
  });

  it("should update role without affecting suspended status", async () => {
    const mockUpdatedUser = {
      id: "user1",
      name: "Test User",
      email: "test@example.com",
      role: "editor",
      suspended: false, // Keep existing suspended status
      deleted: false,
      createdAt: new Date("2024-01-01"),
      emailVerified: true,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockUpdatedUser);

    const res = await app.request("/users/user1", {
      method: "PATCH",
      body: JSON.stringify({ role: "editor" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.user.role).toBe("editor");
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user1" },
      data: { role: "editor" },
      select: expect.any(Object),
    });
    // Should not delete sessions when only updating role
    expect(prisma.session.deleteMany).not.toHaveBeenCalled();
  });

  // Error Handling Tests
  it("should return 500 when database error occurs", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockRejectedValueOnce(
      new Error("Database error")
    );

    const res = await app.request("/users/user1", {
      method: "PATCH",
      body: JSON.stringify({ role: "author" }),
      headers: { "Content-Type": "application/json" },
    });

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to update user" });
  });
});

