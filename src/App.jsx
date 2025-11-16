import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import ManageDrivers from "./pages/ManageDrivers";
import AddDriver from "./pages/AddDriver";
import ManageBuses from "./pages/ManageBuses";
import ManageStudents from "./pages/ManageStudents";
import SetRoute from "./pages/SetRoute";
import LiveTracking from "./pages/LiveTracking";
import AdminNotifications from "./pages/AdminNotifications";
import Settings from "./pages/Settings";
import Help from "./pages/Help";
import Login from "./pages/Login";
import "./styles.css";

const Reports = () => (
  <div className="rounded-card" style={{ padding: "18px 20px" }}>
    <h3 style={{ margin: 0 }}>Reports</h3>
    <p style={{ color: "var(--text-muted)", marginTop: 8 }}>Create and view analytics reports.</p>
  </div>
);

const Placeholder = ({ title, description }) => (
  <div className="rounded-card" style={{ padding: "18px 20px" }}>
    <h3 style={{ margin: 0 }}>{title}</h3>
    <p style={{ color: "var(--text-muted)", marginTop: 8 }}>{description}</p>
  </div>
);

const Layout = () => (
  <div className="app-shell">
    <Sidebar />
    <div className="app-body">
      <Topbar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  </div>
);

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/manage-buses" element={<ManageBuses />} />
        <Route path="/manage-drivers" element={<ManageDrivers />} />
        <Route path="/add-driver" element={<AddDriver />} />
        <Route path="/student-details" element={<ManageStudents />} />
        <Route path="/manage-students" element={<ManageStudents />} />
        <Route path="/live-tracking" element={<LiveTracking />} />
        <Route path="/set-route" element={<SetRoute />} />
        <Route path="/admin-notifications" element={<AdminNotifications />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/help" element={<Help />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
