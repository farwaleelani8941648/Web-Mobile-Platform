import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Hono } from "hono";
import searchBooks from "../../../src/routes/Books/searchBooks.js";
import prisma from "../../../src/lib/prisma.js";

vi.mock("../../../src/lib/prisma", () => ({
  default: {
    book: {
      findMany: vi.fn(),
    },
  },
}));

const app = new Hono();
app.route("/searchBooks", searchBooks);

describe("GET /searchBooks", () => {
  let consoleErrorSpy: any;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it("should return empty array when query is empty", async () => {
    (prisma.book.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/searchBooks?q=", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual([]);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: undefined,
      select: {
        id: true,
        name: true,
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });

  it("should search by title when searchBy is 'title'", async () => {
    const mockBooks = [
      {
        id: 1,
        name: "Test Book",
        author: {
          id: "author1",
          name: "Author Name",
          email: "author@example.com",
        },
      },
    ];

    (prisma.book.findMany as any).mockResolvedValueOnce(mockBooks);

    const res = await app.request("/searchBooks?q=Test&by=title", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual(mockBooks);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: {
        name: {
          contains: "Test",
          mode: "insensitive",
        },
      },
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });

  it("should search by author email when searchBy is 'author'", async () => {
    const mockBooks = [
      {
        id: 2,
        name: "Another Book",
        author: {
          id: "author2",
          name: "Another Author",
          email: "another@example.com",
        },
      },
    ];

    (prisma.book.findMany as any).mockResolvedValueOnce(mockBooks);

    const res = await app.request("/searchBooks?q=another@example.com&by=author", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual(mockBooks);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: {
        author: {
          email: {
            contains: "another@example.com",
            mode: "insensitive",
          },
        },
      },
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });

  it("should search by both title and author when searchBy is 'all'", async () => {
    const mockBooks = [
      {
        id: 3,
        name: "Book Title",
        author: {
          id: "author3",
          name: "Author",
          email: "author@example.com",
        },
      },
    ];

    (prisma.book.findMany as any).mockResolvedValueOnce(mockBooks);

    const res = await app.request("/searchBooks?q=Book&by=all", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual(mockBooks);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: {
        OR: [
          {
            name: {
              contains: "Book",
              mode: "insensitive",
            },
          },
          {
            author: {
              email: {
                contains: "Book",
                mode: "insensitive",
              },
            },
          },
        ],
      },
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });

  it("should default to 'all' when searchBy is not provided", async () => {
    const mockBooks = [
      {
        id: 4,
        name: "Default Search",
        author: {
          id: "author4",
          name: "Default Author",
          email: "default@example.com",
        },
      },
    ];

    (prisma.book.findMany as any).mockResolvedValueOnce(mockBooks);

    const res = await app.request("/searchBooks?q=Default", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json).toEqual(mockBooks);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: {
        OR: expect.any(Array),
      },
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });

  it("should default to 'all' when searchBy is invalid", async () => {
    const mockBooks = [
      {
        id: 5,
        name: "Invalid Search",
        author: {
          id: "author5",
          name: "Invalid Author",
          email: "invalid@example.com",
        },
      },
    ];

    (prisma.book.findMany as any).mockResolvedValueOnce(mockBooks);

    const res = await app.request("/searchBooks?q=Invalid&by=invalid", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: {
        OR: expect.any(Array),
      },
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });

  it("should handle case-insensitive search", async () => {
    const mockBooks = [
      {
        id: 6,
        name: "Case Test",
        author: {
          id: "author6",
          name: "Case Author",
          email: "case@example.com",
        },
      },
    ];

    (prisma.book.findMany as any).mockResolvedValueOnce(mockBooks);

    const res = await app.request("/searchBooks?q=CASE&by=title", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: {
        name: {
          contains: "CASE",
          mode: "insensitive",
        },
      },
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });

  it("should trim query parameter", async () => {
    const mockBooks = [
      {
        id: 7,
        name: "Trimmed Book",
        author: {
          id: "author7",
          name: "Trimmed Author",
          email: "trimmed@example.com",
        },
      },
    ];

    (prisma.book.findMany as any).mockResolvedValueOnce(mockBooks);

    const res = await app.request("/searchBooks?q=%20%20Trimmed%20%20&by=title", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: {
        name: {
          contains: "Trimmed",
          mode: "insensitive",
        },
      },
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });

  it("should respect limit parameter", async () => {
    const mockBooks = Array.from({ length: 5 }, (_, i) => ({
      id: i + 1,
      name: `Book ${i + 1}`,
      author: {
        id: `author${i + 1}`,
        name: `Author ${i + 1}`,
        email: `author${i + 1}@example.com`,
      },
    }));

    (prisma.book.findMany as any).mockResolvedValueOnce(mockBooks);

    const res = await app.request("/searchBooks?q=Book&limit=5", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: expect.any(Object),
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 5,
    });
  });

  it("should default to limit 10 when limit is not provided", async () => {
    (prisma.book.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/searchBooks?q=Test", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: expect.any(Object),
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });

  it("should enforce minimum limit of 1", async () => {
    (prisma.book.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/searchBooks?q=Test&limit=0", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: expect.any(Object),
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 1, // Should enforce minimum of 1
    });
  });

  it("should enforce maximum limit of 50", async () => {
    (prisma.book.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/searchBooks?q=Test&limit=100", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: expect.any(Object),
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 50, // Should cap at 50
    });
  });

  it("should handle non-numeric limit parameter", async () => {
    (prisma.book.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/searchBooks?q=Test&limit=abc", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: expect.any(Object),
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10, // Should default to 10 when invalid
    });
  });

  it("should return books with author information", async () => {
    const mockBooks = [
      {
        id: 8,
        name: "Book With Author",
        author: {
          id: "author8",
          name: "Author Name",
          email: "author@example.com",
        },
      },
    ];

    (prisma.book.findMany as any).mockResolvedValueOnce(mockBooks);

    const res = await app.request("/searchBooks?q=Book", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json[0]).toHaveProperty("author");
    expect(json[0].author).toHaveProperty("id");
    expect(json[0].author).toHaveProperty("name");
    expect(json[0].author).toHaveProperty("email");
  });

  it("should return books ordered by id descending", async () => {
    const mockBooks = [
      {
        id: 10,
        name: "Newer Book",
        author: {
          id: "author10",
          name: "Author",
          email: "author@example.com",
        },
      },
      {
        id: 9,
        name: "Older Book",
        author: {
          id: "author9",
          name: "Author",
          email: "author@example.com",
        },
      },
    ];

    (prisma.book.findMany as any).mockResolvedValueOnce(mockBooks);

    const res = await app.request("/searchBooks?q=Book", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json[0].id).toBe(10);
    expect(json[1].id).toBe(9);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: expect.any(Object),
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });

  it("should return 500 when database error occurs", async () => {
    (prisma.book.findMany as any).mockRejectedValueOnce(
      new Error("Database connection failed")
    );

    const res = await app.request("/searchBooks?q=Test", {
      method: "GET",
    });

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({
      error: "Erreur lors de la recherche de livres.",
    });
  });

  it("should handle empty query with searchBy parameter", async () => {
    (prisma.book.findMany as any).mockResolvedValueOnce([]);

    const res = await app.request("/searchBooks?q=&by=title", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: undefined,
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });

  it("should handle uppercase searchBy parameter", async () => {
    const mockBooks = [
      {
        id: 11,
        name: "Uppercase Test",
        author: {
          id: "author11",
          name: "Author",
          email: "author@example.com",
        },
      },
    ];

    (prisma.book.findMany as any).mockResolvedValueOnce(mockBooks);

    const res = await app.request("/searchBooks?q=Uppercase&by=TITLE", {
      method: "GET",
    });

    expect(res.status).toBe(200);
    expect(prisma.book.findMany).toHaveBeenCalledWith({
      where: {
        name: {
          contains: "Uppercase",
          mode: "insensitive",
        },
      },
      select: expect.any(Object),
      orderBy: {
        id: "desc",
      },
      take: 10,
    });
  });
});
