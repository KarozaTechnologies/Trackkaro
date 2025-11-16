import { NavLink } from "react-router-dom";

const icons = {
  dashboard: (
    <path
      fill="currentColor"
      d="M3 3h8v8H3zM13 3h8v12h-8zM3 13h8v12H3zM13 17h8v8h-8z"
      fillRule="evenodd"
    />
  ),
  buses: (
    <path
      fill="currentColor"
      d="M4 6c0-1.1.9-2 2-2h12c1.1 0 2 .9 2 2v8c0 .7-.4 1.3-1 1.7V17a1 1 0 1 1-2 0v-.5H7V17a1 1 0 1 1-2 0v-1.3C4.4 15.3 4 14.7 4 14zM7 7.5v3h3v-3H7zm5 0v3h5v-3h-5z"
    />
  ),
  drivers: (
    <path
      fill="currentColor"
      d="M12 8a4 4 0 1 1 8 0a4 4 0 0 1-8 0Zm-4 10c0-2.2 3.6-4 8-4s8 1.8 8 4v2H8z"
    />
  ),
  students: (
    <path
      fill="currentColor"
      d="M9 9a3 3 0 1 1 6 0a3 3 0 0 1-6 0Zm9 0a3 3 0 1 1 6 0a3 3 0 0 1-6 0ZM7 16c0-1.7 2.7-3 6-3s6 1.3 6 3v2H7zm11 0c0-1.7 2.7-3 6-3s6 1.3 6 3v2h-12z"
    />
  ),
  tracking: (
    <path
      fill="currentColor"
      d="M16 3a7 7 0 0 1 7 7c0 4.4-4.8 9.5-6.3 11a1 1 0 0 1-1.4 0C13.8 19.5 9 14.4 9 10a7 7 0 0 1 7-7Zm0 4a3 3 0 1 0 0 6a3 3 0 0 0 0-6Z"
    />
  ),
  route: (
    <path
      fill="currentColor"
      d="M6 6a3 3 0 1 1 6 0a3 3 0 0 1-6 0Zm12 12a3 3 0 1 1 6 0a3 3 0 0 1-6 0Zm-8.4-4.4l5-5a3 3 0 0 1 4.2 0l2.6 2.6a1 1 0 0 1-1.4 1.4l-2.6-2.6a1 1 0 0 0-1.4 0l-5 5a1 1 0 1 1-1.4-1.4Z"
    />
  ),
  notifications: (
    <path
      fill="currentColor"
      d="M10 17h12l-1.4-1.4A2 2 0 0 1 20 14v-3a6 6 0 1 0-12 0v3c0 .5-.2 1-.6 1.4zM16 21a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2Z"
    />
  ),
  settings: (
    <path
      fill="currentColor"
      d="M16 10a2 2 0 1 1 0 4a2 2 0 0 1 0-4Zm-6 2c0-.3 0-.7.1-1L7 9l2-3l2.5 1a6 6 0 0 1 1.8-1l.4-2.7h4L18 6c.6.2 1.2.5 1.8.9L22.3 6L24 9l-3 2c.1.6.1 1.3 0 1.9l3 2l-1.7 3l-2.5-.9c-.6.4-1.2.7-1.8.9l-.3 2.7h-4l-.4-2.7a6 6 0 0 1-1.8-1l-2.5 1L7 17l3.1-2c-.1-.3-.1-.7-.1-1Z"
    />
  ),
  help: (
    <path
      fill="currentColor"
      d="M16 4a8 8 0 1 1 0 16a8 8 0 0 1 0-16Zm0 12a1.5 1.5 0 1 0 0 3a1.5 1.5 0 0 0 0-3Zm0-9a3 3 0 0 0-3 3a1 1 0 1 0 2 0a1 1 0 1 1 2 0c0 .7-.5 1.1-1.3 1.7c-.9.6-1.7 1.3-1.7 2.6V15h2v-.7c0-.5.4-.8 1.2-1.4c1-.7 1.8-1.6 1.8-3a3 3 0 0 0-3-3Z"
    />
  ),
};

const Icon = ({ name }) => (
  <span className="nav-icon" aria-hidden="true">
    <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      {icons[name] || icons.dashboard}
    </svg>
  </span>
);

const mainLinks = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/manage-buses", label: "Manage Buses", icon: "buses" },
  { to: "/manage-drivers", label: "Manage Drivers", icon: "drivers" },
  { to: "/student-details", label: "Student Details", icon: "students" },
  { to: "/live-tracking", label: "Live Tracking", icon: "tracking" },
  { to: "/set-route", label: "Set Route", icon: "route" },
  { to: "/admin-notifications", label: "Admin Notifications", icon: "notifications" },
];

const toolLinks = [
  { to: "/settings", label: "Settings", icon: "settings" },
  { to: "/help", label: "Help", icon: "help" },
];

const Sidebar = () => (
  <aside className="sidebar">
    <div className="sidebar-header">
      <div className="app-avatar">TK</div>
      <div className="logo-text">TrackKaro</div>
    </div>

    <nav className="nav-section">
      {mainLinks.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          end
        >
          <Icon name={item.icon} />
          <span className="nav-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>

    <div className="section-title">Tools &amp; Settings</div>
    <nav className="nav-section">
      {toolLinks.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          end
        >
          <Icon name={item.icon} />
          <span className="nav-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  </aside>
);

export default Sidebar;
