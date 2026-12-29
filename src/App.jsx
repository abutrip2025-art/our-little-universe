import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import MemoryStudioPage from './admin/MemoryStudioPage';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './hooks/useAuth';
import { MusicPlayerProvider } from './hooks/useMusicPlayer';
import { UniverseDataProvider } from './hooks/useUniverseData';
import LoginPage from './pages/LoginPage';
import UniverseHomePage from './pages/UniverseHomePage';

export default function App() {
  return (
    <AuthProvider>
      <UniverseDataProvider>
        <MusicPlayerProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/" element={<UniverseHomePage />} />
              <Route
                path="/studio"
                element={
                  <ProtectedRoute>
                    <MemoryStudioPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </MusicPlayerProvider>
      </UniverseDataProvider>
    </AuthProvider>
  );
}
