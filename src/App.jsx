import React, { useState } from "react";
import Sidebar, { BottomNav } from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import FieldList from "./pages/FieldList";
import WorkerList from "./pages/WorkerList";
import InventoryPage from "./pages/InventoryPage";
import TasksPage from "./pages/TasksPage";
import CropScanPage from "./pages/CropScanPage";
import WeatherWidget from "./pages/WeatherWidget";
import ReportsPage from "./pages/ReportsPage";
import SettingsPage from "./pages/SettingsPage";
import LoginPage from "./pages/auth/LoginPage";
import useAuthStore from "./store/authStore";
import useFieldStore from "./store/fieldStore";
import "./styles/global.css";

const App = () => {
  const [activePage, setActivePage] = useState("dashboard");
  const { isAuthenticated } = useAuthStore();
  const { setFarmerName } = useFieldStore();
  const { user } = useAuthStore();

  // Sync farmer name to fieldStore when user logs in
  React.useEffect(() => {
    if (user?.name) setFarmerName(user.name);
  }, [user]);

  if (!isAuthenticated) return <LoginPage />;

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":  return <Dashboard onNavigate={setActivePage} />;
      case "fields":     return <FieldList />;
      case "workers":    return <WorkerList />;
      case "inventory":  return <InventoryPage />;
      case "tasks":      return <TasksPage />;
      case "cropScan":   return <CropScanPage />;
      case "weather":    return <WeatherWidget />;
      case "reports":    return <ReportsPage />;
      case "settings":   return <SettingsPage />;
      default:           return <Dashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="app-main">{renderPage()}</main>
      <BottomNav activePage={activePage} onNavigate={setActivePage} />
    </div>
  );
};

export default App;
