import './App.css'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import HomePage from './pages/HomePage/HomePage'
import CatalogPage from './pages/CatalogPage/CatalogPage'
import BookPage from './pages/BookPage/BookPage'
import ProfilePage from './pages/ProfilePage/ProfilePage'
import AuthPage from './pages/AuthPage/AuthPage'
import DiscussionsPage from './pages/DiscussionsPage/DiscussionsPage'
import ReaderPage from './pages/ReaderPage/ReaderPage'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="catalog" element={<CatalogPage />} />
        <Route path="books/:bookId" element={<BookPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="discussions" element={<DiscussionsPage />} />
        <Route
          path="*"
          element={<div className="page-status">Страница не найдена</div>}
        />
      </Route>
      <Route path="read/:chapterId" element={<ReaderPage />} />
      <Route path="login" element={<AuthPage />} />
      <Route path="register" element={<AuthPage register />} />
    </Routes>
  )
}

export default App
