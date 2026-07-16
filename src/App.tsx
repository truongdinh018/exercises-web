import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ExerciseDetailPage } from './pages/ExerciseDetailPage';
import { ExerciseListPage } from './pages/ExerciseListPage';
import { HomePage } from './pages/HomePage';
import { ProgressPage } from './pages/ProgressPage';

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/bai-tap" element={<ExerciseListPage />} />
          <Route path="/bai-tap/:id" element={<ExerciseDetailPage />} />
          <Route path="/tien-do" element={<ProgressPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
