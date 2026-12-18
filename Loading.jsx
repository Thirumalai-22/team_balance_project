import React from "react";

/* Loading — centered spinner with optional message */
const Loading = ({ message = "Loading..." }) => (
    <div className="loading-overlay">
        <div className="spinner" />
        <div className="loading-text">{message}</div>
    </div>
);

/* EmptyState — shown when a list/table has no data */
export const EmptyState = ({ icon = "📭", title, subtitle, action }) => (
    <div className="empty-state">
        <div className="empty-icon">{icon}</div>
        {title && <div className="empty-title">{title}</div>}
        {subtitle && <div className="empty-subtitle">{subtitle}</div>}
        {action && <div style={{ marginTop: "16px" }}>{action}</div>}
    </div>
);

export default Loading;
