import "dotenv/config";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./lib/auth.js";

import createUser from './routes/Admin/createUser.js';
import deleteUser from './routes/Admin/deleteUser.js';
import getUsers from './routes/Admin/getUsers.js';
import updateUser from './routes/Admin/updateUser.js';
import acceptInvite from './routes/Author/acceptInvite.js';
import getPendingInvites from './routes/Author/getPendingInvites.js';
import refuseInvite from './routes/Author/refuseInvite.js';
import createBook from './routes/Books/createBook.js';
import createLinkPage from './routes/Books/createLinkPage.js';
import createNewPage from './routes/Books/createNewPage.js';
import deleteBook from './routes/Books/DeleteBook.js';
import deletePage from './routes/Books/deletePage.js';
import getAuthorsBook from './routes/Books/getAuthorsBook.js';
import getBookActivities from './routes/Books/getBookActivities.js';
import getBooks from './routes/Books/getBooks.js';
import getInvitedBooks from './routes/Books/getInvitedBooks.js';
import getNeighboursPages from './routes/Books/getNeighboursPages.js';
import getPages from './routes/Books/getPages.js';
import inviteAuthorBook from './routes/Books/inviteAuthorBook.js';
import savePage from './routes/Books/savePage.js';
import searchBooks from './routes/Books/searchBooks.js';
import updateBookStatus from './routes/Books/updateBookStatus.js';
import updatePagesIndices from './routes/Books/updatePagesIndices.js';
import createCollection from './routes/Collection/creationCollection.js';
import getCollections from './routes/Collection/getCollections.js';
import getAllAuthors from './routes/Collection/getAllAuthor.js';
import inviteAuthor from './routes/Collection/inviteAuthor.js';
import deleteCollection from './routes/Collection/deleteCollection.js';
import getAvailableBooks from './routes/Collection/getAvailableBooks.js';
import saveCollection from './routes/Collection/saveCollection.js';
import getCollectionBooks from './routes/Collection/getCollectionBooks.js';
import getAllBooks from './routes/getAllBooks.js';
import getUserReadings from './routes/getUserReadings.js';
import startReading from './routes/startReading.js';
import updateReadingProgress from './routes/updateReadingProgress.js';
import avatars from "./routes/avatars.js";
import activeAvatar from "./routes/activeAvatar.js";
import traits from "./routes/traits.js";
import getLibrary from "./routes/getLibrary.js";
import getImage from "./routes/getImage.js";
import saveGameScore from './routes/saveGameScore.js';
import getLeaderboard from './routes/getLeaderboard.js';
import customLogin from './routes/customLogin.js';

const app = new Hono();

app.use(
  "/*",
  cors({
    origin: (origin) => {
      // When credentials are used, we must return the specific origin, not "*"
      // Return the origin from the request to allow any origin while satisfying browser requirements
      return origin || "*";
    },
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// Custom login route must be registered BEFORE the better-auth handler
// to avoid being intercepted by the catch-all /api/auth/* route
app.route('/api/auth/custom-login', customLogin);

app.on(["GET", "POST"], "/api/auth/*", async (c) => {
  return auth.handler(c.req.raw);
});
app.route('/img', getImage);
app.route('/api/admin/users', createUser);
app.route('/api/admin/users', deleteUser);
app.route('/api/admin/users', getUsers);
app.route('/api/admin/users', updateUser);
app.route('/api/acceptInvite', acceptInvite);
app.route('/api/getPendingInvites', getPendingInvites);
app.route('/api/refuseInvite', refuseInvite);
app.route('/api/createBook', createBook);
app.route('/api/createLinkPage', createLinkPage);
app.route('/api/createNewPage', createNewPage);
app.route('/api/deleteBook', deleteBook);
app.route('/api/deletePage', deletePage);
app.route('/api/getAuthorsBook', getAuthorsBook);
app.route('/api/bookActivities', getBookActivities);
app.route('/api/getBooks', getBooks);
app.route('/api/getInvitedBooks', getInvitedBooks);
app.route('/api/getNeighboursPages', getNeighboursPages);
app.route('/api/getPages', getPages);
app.route('/api/inviteAuthorBook', inviteAuthorBook);
app.route('/api/savePage', savePage);
app.route('/api/searchBooks', searchBooks);
app.route('/api/updateBookStatus', updateBookStatus);
app.route('/api/updatePagesIndices', updatePagesIndices);
app.route('/api/createCollection', createCollection);
app.route('/api/getCollections', getCollections);
app.route('/api/getAllAuthors', getAllAuthors);
app.route('/api/inviteAuthor', inviteAuthor);
app.route('/api/deleteCollection', deleteCollection);
app.route('/api/getAvailableBooks', getAvailableBooks);
app.route('/api/saveCollection', saveCollection);
app.route('/api/getCollectionBooks', getCollectionBooks);
app.route('/api/getAllBooks', getAllBooks);
app.route('/api/getUserReadings', getUserReadings);
app.route('/api/startReading', startReading);
app.route('/api/updateReadingProgress', updateReadingProgress);
app.route("/api/avatars", avatars);
app.route("/api/active-avatar", activeAvatar);
app.route("/api/traits", traits);
app.route("/api/getLibrary", getLibrary);
app.route('/api/saveGameScore', saveGameScore);
app.route('/api/getLeaderboard', getLeaderboard);

app.get("/", (c) => c.text("Backend is running."));

app.notFound((c) => c.json({ error: "not_found", path: c.req.path }, 404));

app.onError((err, c) => {
  console.error("Internal Server Error:", err);
  return c.json({ error: "internal_error" }, 500);
});

const PORT = Number(process.env.PORT ?? 3000);

serve({ fetch: app.fetch, port: PORT }, (info) => {
  console.log(`Server running at http://localhost:${info.port}`);
});