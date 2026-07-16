import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SettingsProvider } from './context/SettingsContext.jsx';
import AppShell from './layout/AppShell.jsx';
import OverviewPage from './routes/OverviewPage.jsx';
import SimulatorPage from './routes/SimulatorPage.jsx';
import DashboardPage from './routes/DashboardPage.jsx';
import CampaignsPage from './routes/CampaignsPage.jsx';

export default function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Navigate to="/overview" replace />} />
            <Route path="/overview" element={<OverviewPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/campaigns" element={<CampaignsPage />} />
            <Route path="*" element={<Navigate to="/overview" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  );
}
