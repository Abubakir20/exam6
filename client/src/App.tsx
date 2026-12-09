import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, RequireAuth } from './auth'
import Login from './pages/Login'
import Words from './pages/Words'
import WordDetail from './pages/WordDetail'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/words"
            element={
              <RequireAuth>
                <Words />
              </RequireAuth>
            }
          />
          <Route
            path="/words/:id"
            element={
              <RequireAuth>
                <WordDetail />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/words" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
