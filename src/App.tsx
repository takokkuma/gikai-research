import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { OverviewPage } from './pages/OverviewPage';
import { MinutesPage } from './pages/MinutesPage';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route
          path="/"
          element={
            <Layout>
              <HomePage />
            </Layout>
          }
        />
        <Route
          path="/:slug"
          element={
            <Layout>
              <OverviewPage />
            </Layout>
          }
        />
        <Route
          path="/:slug/minutes"
          element={
            <Layout>
              <MinutesPage />
            </Layout>
          }
        />
        <Route
          path="*"
          element={
            <Layout>
              <HomePage />
            </Layout>
          }
        />
      </Routes>
    </HashRouter>
  );
}
