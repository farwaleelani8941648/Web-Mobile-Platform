import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Hono } from "hono";
import getBookActivities from "../../../src/routes/Books/getBookActivities.js";
import prisma from "../../../src/lib/prisma.js";
import { auth } from "../../../src/lib/auth.js";

vi.mock("../../../src/lib/prisma", () => ({
  default: {
    book: {
      findUnique: vi.fn(),
    },
    bookActivity: {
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
app.route("/bookActivities", getBookActivities);

describe("GET /bookActivities/:bookId", () => {
  let consoleErrorSpy: any;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it("should return 401 when user is not authenticated", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue(null as any);

    const res = await app.request("/bookActivities/1", {
      method: "GET",
    });

    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({
      error: "Non authentifié.",
    });
    expect(prisma.book.findUnique).not.toHaveBeenCalled();
    expect(prisma.bookActivity.findMany).not.toHaveBeenCalled();
  });

  it("should return 400 when bookId is not a number", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user-123", role: "administrator" },
    } as any);

    const res = await app.request("/bookActivities/abc", {
      method: "GET",
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "Identifiant de livre invalide.",
    });
    expect(prisma.book.findUnique).not.toHaveBeenCalled();
    expect(prisma.bookActivity.findMany).not.toHaveBeenCalled();
  });

  it("should return 400 when bookId is NaN", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user-123", role: "administrator" },
    } as any);

    const res = await app.request("/bookActivities/NaN", {
      method: "GET",
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      error: "Identifiant de livre invalide.",
    });
  });

  it("should return 404 when book does not exist", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "user-123", role: "administrator" },
    } as any);
    (prisma.book.findUnique as any).mockResolvedValueOnce(null);

    const res = await app.request("/bookActivities/999", {
      method: "GET",
    });

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: "Livre introuvable.",
    });
    expect(prisma.bookActivity.findMany).not.toHaveBeenCalled();
  });

  it("should return book and activities when admin accesses any book", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 1,
      name: "Test Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    const mockActivities = [
      {
        id: 1,
        log: "Page created",
        createdAt: new Date("2024-01-01T10:00:00Z"),
      },
      {
        id: 2,
        log: "Page updated",
        createdAt: new Date("2024-01-02T10:00:00Z"),
      },
    ];

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce(mockActivities);

    const res = await app.request("/bookActivities/1", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.book).toEqual({ id: 1, name: "Test Book" });
    expect(json.activities).toHaveLength(2);
    expect(json.activities[0].log).toBe("Page created");
    expect(json.activities[1].log).toBe("Page updated");
  });

  it("should return book and activities when author accesses their own book", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "author-123", role: "author" },
    } as any);

    const mockBook = {
      id: 1,
      name: "My Book",
      authorId: "author-123",
      author: {
        id: "author-123",
        authorContracts: [],
      },
    };

    const mockActivities = [
      {
        id: 1,
        log: "Page created",
        createdAt: new Date("2024-01-01T10:00:00Z"),
      },
    ];

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce(mockActivities);

    const res = await app.request("/bookActivities/1", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.book).toEqual({ id: 1, name: "My Book" });
    expect(json.activities).toHaveLength(1);
  });

  it("should return 403 when author tries to access another author's book", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "author-123", role: "author" },
    } as any);

    const mockBook = {
      id: 1,
      name: "Other Author's Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);

    const res = await app.request("/bookActivities/1", {
      method: "GET",
    });

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({
      error: "Non autorisé à consulter les activités de ce livre.",
    });
    expect(prisma.bookActivity.findMany).not.toHaveBeenCalled();
  });

  it("should return book and activities when editor accesses book with ACCEPTED contract", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "editor-123", role: "editor" },
    } as any);

    const mockBook = {
      id: 1,
      name: "Author's Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [
          {
            id: "contract-1",
            editorId: "editor-123",
            status: "ACCEPTED",
          },
        ],
      },
    };

    const mockActivities = [
      {
        id: 1,
        log: "Page created",
        createdAt: new Date("2024-01-01T10:00:00Z"),
      },
    ];

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce(mockActivities);

    const res = await app.request("/bookActivities/1", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.book).toEqual({ id: 1, name: "Author's Book" });
    expect(json.activities).toHaveLength(1);
  });

  it("should return 403 when editor tries to access book without ACCEPTED contract", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "editor-123", role: "editor" },
    } as any);

    const mockBook = {
      id: 1,
      name: "Author's Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [], // No contract with this editor
      },
    };

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);

    const res = await app.request("/bookActivities/1", {
      method: "GET",
    });

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({
      error: "Non autorisé à consulter les activités de ce livre.",
    });
    expect(prisma.bookActivity.findMany).not.toHaveBeenCalled();
  });

  it("should return 403 when editor tries to access book with PENDING contract only", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "editor-123", role: "editor" },
    } as any);

    const mockBook = {
      id: 1,
      name: "Author's Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [], // Empty array because Prisma filters for ACCEPTED only, so PENDING contracts won't be returned
      },
    };

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);

    const res = await app.request("/bookActivities/1", {
      method: "GET",
    });

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({
      error: "Non autorisé à consulter les activités de ce livre.",
    });
    expect(prisma.bookActivity.findMany).not.toHaveBeenCalled();
  });

  it("should return 403 when player tries to access book activities", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "player-123", role: "player" },
    } as any);

    const mockBook = {
      id: 1,
      name: "Some Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);

    const res = await app.request("/bookActivities/1", {
      method: "GET",
    });

    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({
      error: "Non autorisé à consulter les activités de ce livre.",
    });
    expect(prisma.bookActivity.findMany).not.toHaveBeenCalled();
  });

  it("should return empty activities array when book has no activities", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 2,
      name: "Empty Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/bookActivities/2", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.book).toEqual({ id: 2, name: "Empty Book" });
    expect(json.activities).toEqual([]);
  });

  it("should return activities ordered by createdAt descending", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 3,
      name: "Ordered Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    const mockActivities = [
      {
        id: 3,
        log: "Latest activity",
        createdAt: new Date("2024-01-03T10:00:00Z"),
      },
      {
        id: 2,
        log: "Middle activity",
        createdAt: new Date("2024-01-02T10:00:00Z"),
      },
      {
        id: 1,
        log: "Oldest activity",
        createdAt: new Date("2024-01-01T10:00:00Z"),
      },
    ];

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce(mockActivities);

    const res = await app.request("/bookActivities/3", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.bookActivity.findMany).toHaveBeenCalledWith({
      where: { bookId: 3 },
      orderBy: { createdAt: "desc" },
      take: 25,
      select: {
        id: true,
        log: true,
        createdAt: true,
      },
    });
  });

  it("should default to limit 25 when limit is not provided", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 4,
      name: "Limited Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/bookActivities/4", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.bookActivity.findMany).toHaveBeenCalledWith({
      where: { bookId: 4 },
      orderBy: { createdAt: "desc" },
      take: 25,
      select: {
        id: true,
        log: true,
        createdAt: true,
      },
    });
  });

  it("should respect limit parameter", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 5,
      name: "Limited Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/bookActivities/5?limit=10", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.bookActivity.findMany).toHaveBeenCalledWith({
      where: { bookId: 5 },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        log: true,
        createdAt: true,
      },
    });
  });

  it("should enforce minimum limit of 1", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 6,
      name: "Min Limit Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/bookActivities/6?limit=0", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.bookActivity.findMany).toHaveBeenCalledWith({
      where: { bookId: 6 },
      orderBy: { createdAt: "desc" },
      take: 1, // Should enforce minimum of 1
      select: {
        id: true,
        log: true,
        createdAt: true,
      },
    });
  });

  it("should enforce maximum limit of 100", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 7,
      name: "Max Limit Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/bookActivities/7?limit=200", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.bookActivity.findMany).toHaveBeenCalledWith({
      where: { bookId: 7 },
      orderBy: { createdAt: "desc" },
      take: 100, // Should cap at 100
      select: {
        id: true,
        log: true,
        createdAt: true,
      },
    });
  });

  it("should handle non-numeric limit parameter", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 8,
      name: "Invalid Limit Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/bookActivities/8?limit=abc", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.bookActivity.findMany).toHaveBeenCalledWith({
      where: { bookId: 8 },
      orderBy: { createdAt: "desc" },
      take: 25, // Should default to 25 when invalid
      select: {
        id: true,
        log: true,
        createdAt: true,
      },
    });
  });

  it("should return activities with correct structure", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 9,
      name: "Structured Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    const mockActivities = [
      {
        id: 1,
        log: "Activity log message",
        createdAt: new Date("2024-01-01T10:00:00Z"),
      },
    ];

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce(mockActivities);

    const res = await app.request("/bookActivities/9", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.activities[0]).toHaveProperty("id");
    expect(json.activities[0]).toHaveProperty("log");
    expect(json.activities[0]).toHaveProperty("createdAt");
    expect(json.activities[0].id).toBe(1);
    expect(json.activities[0].log).toBe("Activity log message");
  });

  it("should handle activities with null log", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 10,
      name: "Null Log Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    const mockActivities = [
      {
        id: 1,
        log: null,
        createdAt: new Date("2024-01-01T10:00:00Z"),
      },
    ];

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce(mockActivities);

    const res = await app.request("/bookActivities/10", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.activities[0].log).toBeNull();
  });

  it("should handle activities with null createdAt", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 11,
      name: "Null Date Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    const mockActivities = [
      {
        id: 1,
        log: "Activity",
        createdAt: null,
      },
    ];

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce(mockActivities);

    const res = await app.request("/bookActivities/11", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.activities[0].createdAt).toBeNull();
  });

  it("should return 500 when database error occurs on book lookup", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    (prisma.book.findUnique as any).mockRejectedValueOnce(
      new Error("Database connection failed")
    );

    const res = await app.request("/bookActivities/1", {
      method: "GET",
    });

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "Erreur lors de la récupération des activités du livre.",
    });
  });

  it("should return 500 when database error occurs on activities lookup", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 12,
      name: "Error Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockRejectedValueOnce(
      new Error("Database connection failed")
    );

    const res = await app.request("/bookActivities/12", {
      method: "GET",
    });

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "Erreur lors de la récupération des activités du livre.",
    });
  });

  it("should handle negative bookId (treated as valid number)", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    // Number("-1") is a valid number, so it passes Number.isNaN check
    // The book lookup will fail, returning 404
    (prisma.book.findUnique as any).mockResolvedValueOnce(null);

    const res = await app.request("/bookActivities/-1", {
      method: "GET",
    });

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: "Livre introuvable.",
    });
  });

  it("should handle decimal bookId (treated as valid number)", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    // Number("1.5") is a valid number, so it passes Number.isNaN check
    // The book lookup will fail, returning 404
    (prisma.book.findUnique as any).mockResolvedValueOnce(null);

    const res = await app.request("/bookActivities/1.5", {
      method: "GET",
    });

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      error: "Livre introuvable.",
    });
  });

  it("should fetch activities after authorization check", async () => {
    vi.mocked(auth.api.getSession).mockResolvedValue({
      user: { id: "admin-123", role: "administrator" },
    } as any);

    const mockBook = {
      id: 13,
      name: "Parallel Book",
      authorId: "author-456",
      author: {
        id: "author-456",
        authorContracts: [],
      },
    };

    const mockActivities = [
      {
        id: 1,
        log: "Activity",
        createdAt: new Date("2024-01-01T10:00:00Z"),
      },
    ];

    (prisma.book.findUnique as any).mockResolvedValueOnce(mockBook);
    (prisma.bookActivity.findMany as any).mockResolvedValueOnce(mockActivities);

    const res = await app.request("/bookActivities/13", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    // Both queries should be called
    expect(prisma.book.findUnique).toHaveBeenCalled();
    expect(prisma.bookActivity.findMany).toHaveBeenCalled();
  });
});
