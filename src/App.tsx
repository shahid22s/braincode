import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import MaterialSaver from './pages/MaterialSaver';
import SmartNotes from './pages/SmartNotes';
import QuestionPaper from './pages/QuestionPaper';
import AiTutor from './pages/AiTutor';
import TodoManager from './pages/TodoManager';
import Library from './pages/Library';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" />;
  return <>{children}</>;
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="library" element={<Library />} />
            <Route path="material" element={<MaterialSaver />} />
            <Route path="notes" element={<SmartNotes />} />
            <Route path="questions" element={<QuestionPaper />} />
            <Route path="tutor" element={<AiTutor />} />
            <Route path="todos" element={<TodoManager />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
