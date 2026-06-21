import { BrowserRouter, Route, Routes } from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import MobileNav from "./components/layout/MobileNav";
import ThemeToggle from "./components/layout/ThemeToggle";
import DashboardPage from "./pages/DashboardPage";
import HabitsPage from "./pages/HabitsPage";
import StatsPage from "./pages/StatsPage";
import BackupPage from "./pages/BackupPage";
import SettingsPage from "./pages/SettingsPage";
import { ThemeProvider } from "./context/ThemeContext";
import { AppProvider } from "./context/AppContext";
import ToastHost from "./components/ui/Toast";

export default function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <BrowserRouter>
          <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
            <MobileNav />
            <div className="flex flex-1">
              <Sidebar />
              <main className="flex-1 overflow-x-hidden">
                <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
                  <div className="flex items-center justify-end">
                    <ThemeToggle />
                  </div>
                  <Routes>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/habitos" element={<HabitsPage />} />
                    <Route path="/estadisticas" element={<StatsPage />} />
                    <Route path="/respaldo" element={<BackupPage />} />
                    <Route path="/ajustes" element={<SettingsPage />} />
                    <Route path="*" element={<DashboardPage />} />
                  </Routes>
                </div>
              </main>
            </div>
          </div>
        </BrowserRouter>
        <ToastHost />
      </AppProvider>
    </ThemeProvider>
  );
}
