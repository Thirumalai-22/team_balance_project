import React, { useState, useEffect } from "react";
import { Projects as ProjectsAPI, Teams as TeamsAPI } from "../services/api";
import Loading from "../components/Loading";
import Badge from "../components/Badge";

const TeamFormation = () => {
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState("");
    const [generating, setGenerating] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = async () => {
        try {
            const res = await ProjectsAPI.list();
            if (res.data.status) {
                setProjects(res.data.data);
            }
        } catch (e) {
            setError("Failed to load projects.");
        }
    };

    const handleGenerate = async () => {
        if (!selectedProject) {
            setError("Please select a project first.");
            return;
        }

        setGenerating(true);
        setError("");
        setSuccess("");
        setResult(null);

        try {
            const res = await TeamsAPI.generate({ project_id: parseInt(selectedProject) });
            if (res.data.status) {
                setResult(res.data);
                setSuccess("Balanced teams generated successfully!");
            } else {
                setError(res.data.message || "Failed to generate teams.");
            }
        } catch (e) {
            setError("Error generating teams. Make sure enough students and skills exist.");
        } finally {
            setGenerating(false);
        }
    };

    const currentProject = projects.find((p) => p.project_id === parseInt(selectedProject));

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Automatic Team Formation</h1>
                    <p className="page-subtitle">Generate balanced student teams based on project skill requirements</p>
                </div>
            </div>

            {success && <div className="alert alert-success">✓ {success}</div>}
            {error && <div className="alert alert-error">⚠ {error}</div>}

            {/* Selection Card */}
            <div className="card" style={{ marginBottom: "24px" }}>
                <div className="card-body">
                    <div style={{ display: "flex", gap: "16px", alignItems: "flex-end", flexWrap: "wrap" }}>
                        <div className="form-group" style={{ flex: 1, minWidth: "280px", marginBottom: 0 }}>
                            <label className="form-label">Select Project for Team Generation</label>
                            <select
                                id="team-project-select"
                                className="form-control"
                                value={selectedProject}
                                onChange={(e) => {
                                    setSelectedProject(e.target.value);
                                    setResult(null);
                                    setError("");
                                    setSuccess("");
                                }}
                            >
                                <option value="">— Choose a Project —</option>
                                {projects.map((p) => (
                                    <option key={p.project_id} value={p.project_id}>
                                        {p.project_code} — {p.project_name} ({p.min_team_size}-{p.max_team_size} members)
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            id="generate-teams-btn"
                            className="btn btn-primary"
                            onClick={handleGenerate}
                            disabled={generating || !selectedProject}
                            style={{ height: "42px", padding: "0 24px" }}
                        >
                            {generating ? "⚡ Running Algorithm..." : "⚡ Generate Balanced Teams"}
                        </button>
                    </div>

                    {currentProject && (
                        <div style={{ marginTop: "16px", paddingTop: "16px", borderTop: "1px solid var(--border-subtle)" }}>
                            <h4 style={{ margin: "0 0 8px 0", color: "var(--text-primary)" }}>Project Overview</h4>
                            <p style={{ margin: "0 0 12px 0", fontSize: "14px", color: "var(--text-secondary)" }}>
                                {currentProject.description || "No description available."}
                            </p>
                            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                                <span className="tag tag-indigo">Min Size: {currentProject.min_team_size}</span>
                                <span className="tag tag-indigo">Max Size: {currentProject.max_team_size}</span>
                                <span className="tag tag-indigo">Requirements: {currentProject.requirements?.length || 0} skill(s)</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Loading */}
            {generating && <Loading message="Executing Snake-Draft Team Formation Algorithm & Compatibility Scoring..." />}

            {/* Warnings */}
            {result?.warnings && result.warnings.length > 0 && (
                <div style={{ marginBottom: "20px" }}>
                    {result.warnings.map((w, i) => (
                        <div key={i} className="alert alert-error" style={{ marginBottom: "8px" }}>
                            ⚠ {w}
                        </div>
                    ))}
                </div>
            )}

            {/* Generated Teams Output */}
            {result?.teams && (
                <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
                        <h2 style={{ margin: 0, color: "var(--text-primary)" }}>
                            Generated Teams ({result.teams.length})
                        </h2>
                        <span style={{ fontSize: "14px", color: "var(--text-muted)" }}>
                            Total Students Assigned: {result.summary?.total_students}
                        </span>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: "20px" }}>
                        {result.teams.map((team) => (
                            <div key={team.team_id || team.team_code} className="card" style={{ display: "flex", flexDirection: "column" }}>
                                <div className="card-header" style={{ justifyContent: "space-between" }}>
                                    <div>
                                        <span className="card-title">{team.team_name}</span>
                                        <div style={{ fontSize: "12px", color: "var(--indigo-400)", fontFamily: "monospace", marginTop: "2px" }}>
                                            {team.team_code}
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
                                    {/* Score Breakdown */}
                                    <div style={{ background: "var(--navy-800)", padding: "12px", borderRadius: "var(--radius-md)", marginBottom: "16px" }}>
                                        <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px" }}>
                                            SCORE BREAKDOWN
                                        </div>
                                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px", textAlign: "center" }}>
                                            <div>
                                                <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)" }}>
                                                    {team.score_breakdown?.skill_coverage}%
                                                </div>
                                                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Coverage (50%)</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)" }}>
                                                    {team.score_breakdown?.skill_diversity}%
                                                </div>
                                                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Diversity (30%)</div>
                                            </div>
                                            <div>
                                                <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--text-primary)" }}>
                                                    {team.score_breakdown?.experience_balance}%
                                                </div>
                                                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>Balance (20%)</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Members */}
                                    <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px" }}>
                                        Team Members ({team.members.length})
                                    </div>
                                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                                        {team.members.map((m) => (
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
                                                <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--accent-blue)" }}>
                                                    {m.match_score ? `${m.match_score}%` : ""}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeamFormation;
