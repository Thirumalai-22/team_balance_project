import React from "react";

const Header = ({ title, subtitle, collapsed }) => {
    return (
        <header className={`header${collapsed ? " sidebar-collapsed" : ""}`}>
            <div className="header-left">
                <div className="header-title">{title}</div>
                {subtitle && (
                    <div className="header-breadcrumb">{subtitle}</div>
                )}
            </div>
            <div className="header-right">
                <span className="header-badge">Admin Panel</span>
            </div>
        </header>
    );
};

export default Header;
