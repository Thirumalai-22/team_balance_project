import React, { useState, useEffect } from "react";
import { Dashboard as DashboardAPI } from "../services/api";
import StatCard from "../components/StatCard";
import Loading from "../components/Loading";

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const res = await DashboardAPI.stats();
            if (res.data.status) {
                setStats(res.data.data);
            } else {
                setError("Failed to load dashboard statistics.");
            }
        } catch (err) {
            setError("Cannot connect to server. Ensure XAMPP is running.");
        } finally {
            setLoading(false);
        }
    };

    const user = JSON.parse(localStorage.getItem("tb_user") || "{}");

    return (
        <div className="page-container">
            {/* Welcome Banner */}
            <div
                style={{
                    background: "linear-gradient(135deg, rgba(79,70,229,0.15), rgba(139,92,246,0.1))",
                    border: "1px solid rgba(79,70,229,0.2)",
                    borderRadius: "var(--radius-xl)",
                    padding: "28px 32px",
                    marginBottom: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "20px",
                    flexWrap: "wrap",
                }}
            >
                <div>
                    <div style={{ fontSize: "22px", fontWeight: 800, color: "var(--text-primary)", marginBottom: "6px" }}>
                        Welcome back, {user.username || "Admin"} 👋
                    </div>
                    <div style={{ fontSize: "14px", color: "var(--text-secondary)" }}>
                        TeamBalance — Multi-Factor Student Team Formation System
                    </div>
                </div>
                <div style={{ fontSize: "48px" }}>🏆</div>
            </div>

            {/* Stats Grid */}
            {loading ? (
                <Loading message="Loading dashboard statistics..." />
            ) : error ? (
                <div className="alert alert-error">{error}</div>
            ) : (
                <div className="stats-grid">
                    <StatCard
                        value={stats?.total_students ?? 0}
                        label="Total Students"
                        sub={`${stats?.active_students ?? 0} active`}
                        color="blue"
                        icon="👥"
                    />
                    <StatCard
                        value={stats?.available_students ?? 0}
                        label="Available for Teams"
                        sub="Excludes unavailable"
                        color="green"
                        icon="✅"
                    />
                    <StatCard
                        value={stats?.total_skills ?? 0}
                        label="Total Skills"
                        sub={`${stats?.active_skills ?? 0} active`}
                        color="violet"
                        icon="🎯"
                    />
                    <StatCard
                        value={stats?.total_projects ?? 0}
                        label="Total Projects"
                        sub={`${stats?.open_projects ?? 0} open`}
                        color="amber"
                        icon="📁"
                    />
                    <StatCard
                        value={stats?.total_teams ?? 0}
                        label="Total Teams"
                        sub={`${stats?.generated_teams ?? 0} generated`}
                        color="teal"
                        icon="🏆"
                    />
                    <StatCard
                        value={
                            stats?.avg_compatibility_score > 0
                                ? `${stats.avg_compatibility_score}%`
                                : "N/A"
                        }
                        label="Avg Compatibility"
                        sub="Across all teams"
                        color="indigo"
                        icon="📊"
                    />
                </div>
            )}

            {/* Workflow Guide */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">📋 How TeamBalance Works</h3>
                </div>
                <div className="card-body">
                    <div
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                            gap: "16px",
                        }}
                    >
                        {[
                            { step: "1", icon: "👥", title: "Add Students", desc: "Register students with their experience level and availability" },
                            { step: "2", icon: "🎯", title: "Assign Skills", desc: "Map student skills with proficiency levels (Beginner/Intermediate/Advanced)" },
                            { step: "3", icon: "📁", title: "Create Project", desc: "Define project with team size, type, and timeline" },
                            { step: "4", icon: "📋", title: "Set Requirements", desc: "Specify required skills, proficiency, and importance weights" },
                            { step: "5", icon: "⚡", title: "Generate Teams", desc: "Algorithm automatically creates balanced teams using snake-draft" },
                            { step: "6", icon: "📊", title: "View Scores", desc: "See compatibility scores and breakdown (Coverage + Diversity + Balance)" },
                        ].map((w) => (
                            <div
                                key={w.step}
                                style={{
                                    padding: "16px",
                                    background: "var(--navy-800)",
                                    borderRadius: "var(--radius-md)",
                                    border: "1px solid var(--border-subtle)",
                                }}
                            >
                                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
                                    <div
                                        style={{
                                            width: "24px",
                                            height: "24px",
                                            borderRadius: "50%",
                                            background: "var(--indigo-600)",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            fontSize: "11px",
                                            fontWeight: 700,
                                            color: "white",
                                            flexShrink: 0,
                                        }}
                                    >
                                        {w.step}
                                    </div>
                                    <span style={{ fontSize: "16px" }}>{w.icon}</span>
                                    <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary)" }}>
                                        {w.title}
                                    </span>
                                </div>
                                <p style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.5 }}>
                                    {w.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Algorithm Info */}
            <div className="card" style={{ marginTop: "20px" }}>
                <div className="card-header">
                    <h3 className="card-title">⚡ Compatibility Score Formula</h3>
                </div>
                <div className="card-body">
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
                        {[
                            { label: "Skill Coverage", weight: "50%", color: "var(--accent-green)", desc: "% of required project skills covered by the team" },
                            { label: "Skill Diversity", weight: "30%", color: "var(--accent-blue)", desc: "Variety of unique skills present in the team" },
                            { label: "Experience Balance", weight: "20%", color: "var(--accent-amber)", desc: "Even distribution of Beginner / Intermediate / Advanced" },
                        ].map((f) => (
                            <div
                                key={f.label}
                                style={{
                                    padding: "16px",
                                    background: "var(--navy-800)",
                                    borderRadius: "var(--radius-md)",
                                    border: "1px solid var(--border-subtle)",
                                    textAlign: "center",
                                }}
                            >
                                <div style={{ fontSize: "28px", fontWeight: 800, color: f.color, marginBottom: "4px" }}>
                                    {f.weight}
                                </div>
                                <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary)", marginBottom: "6px" }}>
                                    {f.label}
                                </div>
                                <div style={{ fontSize: "12px", color: "var(--text-muted)", lineHeight: 1.5 }}>
                                    {f.desc}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div
                        style={{
                            marginTop: "16px",
                            padding: "12px 16px",
                            background: "rgba(79,70,229,0.1)",
                            border: "1px solid rgba(79,70,229,0.2)",
                            borderRadius: "var(--radius-md)",
                            fontSize: "13px",
                            color: "var(--text-secondary)",
                        }}
                    >
                        <strong style={{ color: "var(--indigo-400)" }}>Classification: </strong>
                        🟢 90–100 = Excellent &nbsp;|&nbsp; 🔵 80–89 = Good &nbsp;|&nbsp; 🟡 70–79 = Average &nbsp;|&nbsp; 🔴 &lt;70 = Needs Improvement
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
