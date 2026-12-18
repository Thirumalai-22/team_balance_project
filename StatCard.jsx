import React from "react";

/* 
    StatCard — animated metric card for dashboard
    Props: value, label, sub, color (blue/indigo/violet/teal/amber/green), icon
*/
const StatCard = ({ value, label, sub, color = "indigo", icon }) => {
    return (
        <div className={`stat-card ${color}`}>
            {icon && (
                <div className="stat-icon-wrap">
                    <span style={{ fontSize: "20px" }}>{icon}</span>
                </div>
            )}
            <div className="stat-value">{value ?? "—"}</div>
            <div className="stat-label">{label}</div>
            {sub && <div className="stat-sub">{sub}</div>}
        </div>
    );
};

export default StatCard;
