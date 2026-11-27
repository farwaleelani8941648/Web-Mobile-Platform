import { BrowserRouter, Routes, Route } from "react-router-dom"

import Home from "./pages/home"
import Dashboard from "./pages/dashboard"

import BooksPanel from "./pages/Books/booksPanel"
import BookCreation from "./pages/Books/bookCreation"
import BookEdit from "./pages/Books/bookEdit"
import BookTreeView from "./pages/Books/bookTreeView"
import BooksList from "./pages/BooksList"
import BookReader from "./pages/BookReader"
import MyReadings from "./pages/MyReadings"

import Player from "./pages/player"
import AvatarCreator from "./pages/player/AvatarCreator"
import PlayerSearchBooks from "./pages/player/PlayerSearchBooks"
import LadderXp from "./pages/player/ladderXpPage"

import EditorPanel from "./pages/Editor/EditorPanel"
import EditorBooksPanel from "./pages/Editor/EditorBooksPanel"
import CollectionCreation from "./pages/Editor/collectionCreation"
import EditCollection from "./pages/Editor/EditCollection"
import BookTreeViewEditor from "./pages/Editor/bookTreeViewEditor"

import AdminDashboard from "./pages/adminDashboard"
import AdminBookActivity from "./pages/adminBookActivity"
import AdminUserManagement from "./pages/adminUserManagement"
import BookActivity from "./pages/BookActivity"

import ProtectedRoute from "./components/ProtectedRoute"
import AdminRoute from "./components/AdminRoute"
import AuthorRoute from "./components/ProtectedRouteAuthor"
import EditorRoute from "./components/ProtectedRouteEditor"

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/booksPanel"
          element={
            <AuthorRoute>
              <BooksPanel />
            </AuthorRoute>
          }
        />

        <Route
          path="/bookCreation"
          element={
            <AuthorRoute>
              <BookCreation />
            </AuthorRoute>
          }
        />

        <Route
          path="/bookEdit/:bookId/:pageIndex"
          element={
            <AuthorRoute>
              <BookEdit />
            </AuthorRoute>
          }
        />

        <Route
          path="/bookTreeView/:bookId"
          element={
            <AuthorRoute>
              <BookTreeView />
            </AuthorRoute>
          }
        />

        <Route
          path="/books"
          element={
            <ProtectedRoute>
              <BooksList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/read/:bookId"
          element={
            <ProtectedRoute>
              <BookReader />
            </ProtectedRoute>
          }
        />

        <Route
          path="/my-readings"
          element={
            <ProtectedRoute>
              <MyReadings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/player"
          element={
            <ProtectedRoute>
              <Player />
            </ProtectedRoute>
          }
        >
          <Route index element={<AvatarCreator />} />
          <Route path="avatar" element={<AvatarCreator />} />
          <Route path="search" element={<PlayerSearchBooks />} />
        </Route>

        <Route
          path="/ladderXp"
          element={
            <ProtectedRoute>
              <LadderXp />
            </ProtectedRoute>
          }
        />

        <Route
          path="/editorPanel"
          element={
            <EditorRoute>
              <EditorPanel />
            </EditorRoute>
          }
        />

        <Route
          path="/editorBooksPanel"
          element={
            <EditorRoute>
              <EditorBooksPanel />
            </EditorRoute>
          }
        />

        <Route
          path="/collectionCreation"
          element={
            <EditorRoute>
              <CollectionCreation />
            </EditorRoute>
          }
        />

        <Route
          path="/editCollection/:collectionId"
          element={
            <EditorRoute>
              <EditCollection />
            </EditorRoute>
          }
        />
        
        <Route
          path="/bookTreeViewEditor/:bookId"
          element={
            <EditorRoute>
              <BookTreeViewEditor />
            </EditorRoute>
          }
        />

        <Route
          path="/admin-dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        <Route
          path="/admin-book-activity"
          element={
            <AdminRoute>
              <AdminBookActivity />
            </AdminRoute>
          }
        />

        <Route
          path="/admin-user-management"
          element={
            <AdminRoute>
              <AdminUserManagement />
            </AdminRoute>
          }
        />

        <Route
          path="/bookActivity/:bookId"
          element={
            <ProtectedRoute>
              <BookActivity />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  )
}

export default App
