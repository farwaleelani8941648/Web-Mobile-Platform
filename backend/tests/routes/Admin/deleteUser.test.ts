import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Hono } from "hono";
import deleteUser from "../../../src/routes/Admin/deleteUser.js";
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
app.route("/users", deleteUser);

describe("DELETE /users/:userId", () => {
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

    const res = await app.request("/users/user123", {
      method: "DELETE",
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
      method: "DELETE",
    });

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "Unauthorized" });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("should return 400 when trying to delete yourself", async () => {
    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });

    const res = await app.request("/users/admin1", {
      method: "DELETE",
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Cannot delete yourself" });
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it("should successfully delete a user (soft delete)", async () => {
    const mockDeletedUser = {
      id: "user1",
      name: "Test User",
      email: "test@example.com",
      role: "player",
      suspended: true,
      deleted: true,
      createdAt: new Date("2024-01-01"),
      emailVerified: true,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockDeletedUser);
    (prisma.session.deleteMany as any).mockResolvedValueOnce({ count: 2 });

    const res = await app.request("/users/user1", {
      method: "DELETE",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.user.id).toBe(mockDeletedUser.id);
    expect(json.user.name).toBe(mockDeletedUser.name);
    expect(json.user.email).toBe(mockDeletedUser.email);
    expect(json.user.role).toBe(mockDeletedUser.role);
    expect(json.user.deleted).toBe(true);
    expect(json.user.suspended).toBe(true);
    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: "user1" },
      data: {
        deleted: true,
        suspended: true,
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
    });
    expect(prisma.session.deleteMany).toHaveBeenCalledWith({
      where: { userId: "user1" },
    });
  });

  it("should delete all user sessions when deleting a user", async () => {
    const mockDeletedUser = {
      id: "user2",
      name: "Another User",
      email: "another@example.com",
      role: "author",
      suspended: true,
      deleted: true,
      createdAt: new Date("2024-01-02"),
      emailVerified: false,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockDeletedUser);
    (prisma.session.deleteMany as any).mockResolvedValueOnce({ count: 5 });

    const res = await app.request("/users/user2", {
      method: "DELETE",
    });

    expect(res.status).toBe(200);
    expect(prisma.session.deleteMany).toHaveBeenCalledWith({
      where: { userId: "user2" },
    });
  });

  it("should return 500 when database error occurs during user update", async () => {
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
      method: "DELETE",
    });

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to delete user" });
  });

  it("should return 500 when database error occurs during session deletion", async () => {
    const mockDeletedUser = {
      id: "user1",
      name: "Test User",
      email: "test@example.com",
      role: "player",
      suspended: true,
      deleted: true,
      createdAt: new Date("2024-01-01"),
      emailVerified: true,
    };

    (auth.api.getSession as any).mockResolvedValueOnce({
      user: {
        id: "admin1",
        role: "administrator",
      },
    });
    (prisma.user.update as any).mockResolvedValueOnce(mockDeletedUser);
    (prisma.session.deleteMany as any).mockRejectedValueOnce(
      new Error("Session deletion failed")
    );

    const res = await app.request("/users/user1", {
      method: "DELETE",
    });

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Failed to delete user" });
  });
});
