import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, RequireAuth } from './auth'
import Login from './pages/Login'
import Words from './pages/Words'
import WordDetail from './pages/WordDetail'
import Lists from './pages/Lists'
import ListDetail from './pages/ListDetail'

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
          <Route
            path="/lists"
            element={
              <RequireAuth>
                <Lists />
              </RequireAuth>
            }
          />
          <Route
            path="/lists/:id"
            element={
              <RequireAuth>
                <ListDetail />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/words" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
