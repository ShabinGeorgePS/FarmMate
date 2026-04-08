import React, { useState } from "react";
import Sidebar, { BottomNav } from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import FieldList from "./pages/FieldList";
import WorkerList from "./pages/WorkerList";
import InventoryPage from "./pages/InventoryPage";
import "./styles/global.css";

// Placeholder pages for modules to be built next
const ComingSoon = ({ label }) => (
  <div className="page-container">
    <div className="empty-state">
      <div className="empty-state__icon">🚧</div>
      <p className="empty-state__text">{label}</p>
      <p className="empty-state__sub">This module is coming soon!</p>
    </div>
  </div>
);

const App = () => {
  const [activePage, setActivePage] = useState("dashboard");

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard onNavigate={setActivePage} />;
      case "fields":
        return <FieldList />;
      case "workers":
        return <WorkerList />;
      case "inventory":
        return <InventoryPage />;
      case "tasks":
        return <ComingSoon label="Task Assignment" />;
      case "cropScan":
        return <ComingSoon label="AI Crop Scan" />;
      case "settings":
        return <ComingSoon label="Settings" />;
      default:
        return <Dashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="app-main">
        {renderPage()}
      </main>
      <BottomNav activePage={activePage} onNavigate={setActivePage} />
    </div>
  );
};

export default App;
