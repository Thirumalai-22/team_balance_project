import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

/* Icons as simple Unicode/SVG strings for no external dependency */
const Icon = ({ name }) => {
    const icons = {
        dashboard: "📊",
        students:  "👥",
        skills:    "🎯",
        projects:  "📁",
        requirements: "📋",
        teamFormation: "⚡",
        teams:     "🏆",
        logout:    "🚪",
        collapse:  "◀",
        expand:    "▶",
    };
    return <span style={{ fontSize: "16px" }}>{icons[name] || "•"}</span>;
};

const Sidebar = ({ collapsed, onToggle }) => {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("tb_user") || "{}");
    const initials = user.username
        ? user.username.substring(0, 2).toUpperCase()
        : "A";

    const handleLogout = () => {
        localStorage.removeItem("tb_user");
        navigate("/login");
    };

    const navItems = [
        { to: "/dashboard",        label: "Dashboard",        icon: "dashboard" },
        { to: "/students",         label: "Students",         icon: "students" },
        { to: "/skills",           label: "Skills",           icon: "skills" },
        { to: "/projects",         label: "Projects",         icon: "projects" },
        { to: "/requirements",     label: "Requirements",     icon: "requirements" },
        { to: "/team-formation",   label: "Team Formation",   icon: "teamFormation" },
        { to: "/teams",            label: "Teams",            icon: "teams" },
    ];

    return (
        <aside className={`sidebar${collapsed ? " collapsed" : ""}`}>

            {/* Logo */}
            <div className="sidebar-logo" onClick={() => navigate("/dashboard")} style={{ cursor: "pointer" }}>
                <div className="logo-icon">TB</div>
                <div className="logo-text">
                    <div className="logo-title">TeamBalance</div>
                    <div className="logo-subtitle">Team Formation</div>
                </div>
            </div>

            {/* Toggle button */}
            <button
                className="sidebar-toggle"
                onClick={onToggle}
                title={collapsed ? "Expand" : "Collapse"}
            >
                <Icon name={collapsed ? "expand" : "collapse"} />
            </button>

            {/* Navigation */}
            <nav className="sidebar-nav">
                {!collapsed && (
                    <div className="nav-section-label">Main Menu</div>
                )}

                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                            "nav-item" + (isActive ? " active" : "")
                        }
                        title={collapsed ? item.label : ""}
                    >
                        <span className="nav-icon">
                            <Icon name={item.icon} />
                        </span>
                        <span className="nav-label">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            {/* Footer */}
            <div className="sidebar-footer">
                <div
                    className="user-profile"
                    onClick={() => navigate("/dashboard")}
                    style={{
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        padding: "8px",
                        borderRadius: "var(--radius-md)",
                        transition: "background 0.2s",
                    }}
                    title="Go to Dashboard"
                >
                    <div className="user-avatar">{initials}</div>
                    <div className="user-info">
                        <div className="user-name">{user.username || "Admin"}</div>
                        <div className="user-role">{user.user_type || "ADMIN"}</div>
                    </div>
                </div>

                <button
                    className="nav-item"
                    style={{ width: "100%", border: "none", background: "none", marginTop: "4px" }}
                    onClick={handleLogout}
                    title="Logout"
                >
                    <span className="nav-icon">
                        <Icon name="logout" />
                    </span>
                    <span className="nav-label">Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
