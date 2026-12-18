import React, { useState, useEffect, useCallback } from "react";
import { Teams as TeamsAPI, Projects as ProjectsAPI } from "../services/api";
import Loading, { EmptyState } from "../components/Loading";
import Badge from "../components/Badge";

const Teams = () => {
    const [teams, setTeams] = useState([]);
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = async () => {
        try {
            const res = await ProjectsAPI.list();
            if (res.data.status) setProjects(res.data.data);
        } catch (e) { /* ignore */ }
    };

    const loadTeams = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (selectedProject) params.project_id = selectedProject;
            const res = await TeamsAPI.list(params);
            if (res.data.status) {
                setTeams(res.data.data);
            }
        } catch (e) {
            setError("Failed to load teams.");
        } finally {
            setLoading(false);
        }
    }, [selectedProject]);

    useEffect(() => {
        loadTeams();
    }, [loadTeams]);

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Teams</h1>
                    <p className="page-subtitle">View formed teams and compatibility scores</p>
                </div>
            </div>

            {error && <div className="alert alert-error">⚠ {error}</div>}

            {/* Filter */}
            <div className="card" style={{ marginBottom: "24px" }}>
                <div className="card-body">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Filter by Project</label>
                        <select
                            id="teams-project-filter"
                            className="form-control"
                            value={selectedProject}
                            onChange={(e) => setSelectedProject(e.target.value)}
                            style={{ maxWidth: "480px" }}
                        >
                            <option value="">All Projects</option>
                            {projects.map((p) => (
                                <option key={p.project_id} value={p.project_id}>
                                    {p.project_code} — {p.project_name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Teams List */}
            {loading ? (
                <Loading message="Loading teams..." />
            ) : teams.length === 0 ? (
                <EmptyState
                    icon="🏆"
                    title="No teams generated yet"
                    subtitle="Go to Team Formation page to generate balanced teams"
                />
            ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: "20px" }}>
                    {teams.map((team) => (
                        <div key={team.team_id} className="card" style={{ display: "flex", flexDirection: "column" }}>
                            <div className="card-header" style={{ justifyContent: "space-between" }}>
                                <div>
                                    <span className="card-title">{team.team_name}</span>
                                    <div style={{ fontSize: "12px", color: "var(--indigo-400)", fontFamily: "monospace", marginTop: "2px" }}>
                                        {team.team_code} | {team.project_name}
                                    </div>
                                </div>
                                <div style={{ textAlign: "right" }}>
                                    <div style={{ fontSize: "20px", fontWeight: 800, color: "var(--accent-green)" }}>
                                        {team.compatibility_score}%
                                    </div>
                                    <Badge text={team.classification} />
                                </div>
                            </div>

                            <div className="card-body" style={{ flex: 1 }}>
                                <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px" }}>
                                    Members ({team.members?.length || 0})
                                </div>
                                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                    {team.members?.map((m) => (
                                        <div
                                            key={m.student_id}
                                            style={{
                                                padding: "10px 12px",
                                                background: "var(--navy-900)",
                                                border: "1px solid var(--border-subtle)",
                                                borderRadius: "var(--radius-md)",
                                                display: "flex",
                                                justifyContent: "space-between",
                                                alignItems: "center",
                                            }}
                                        >
                                            <div>
                                                <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-primary)" }}>
                                                    {m.full_name} <span style={{ fontSize: "11px", color: "var(--indigo-400)" }}>({m.register_number})</span>
                                                </div>
                                                <div style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                                                    Role: <strong>{m.assigned_role}</strong> | Exp: {m.experience_level}
                                                </div>
                                            </div>
                                            <Badge text={m.availability || "AVAILABLE"} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Teams;
