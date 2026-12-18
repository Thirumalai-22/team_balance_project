import React, { useState, useEffect } from "react";
import { Projects as ProjectsAPI, Skills as SkillsAPI } from "../services/api";
import Loading, { EmptyState } from "../components/Loading";
import Badge from "../components/Badge";

const PROFICIENCY = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

const Requirements = () => {
    const [projects, setProjects] = useState([]);
    const [skills, setSkills] = useState([]);
    const [requirements, setRequirements] = useState([]);
    const [selectedProject, setSelectedProject] = useState("");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editReq, setEditReq] = useState(null);
    const [form, setForm] = useState({
        skill_id: "",
        required_proficiency: "INTERMEDIATE",
        required_count: 1,
        is_mandatory: 1,
    });
    const [touched, setTouched] = useState({});
    const [deleteId, setDeleteId] = useState(null);
    const [showConfirm, setShowConfirm] = useState(false);

    useEffect(() => {
        loadProjects();
        loadSkills();
    }, []);

    useEffect(() => {
        if (selectedProject) loadRequirements(selectedProject);
        else setRequirements([]);
    }, [selectedProject]);

    const loadProjects = async () => {
        try {
            const res = await ProjectsAPI.list();
            if (res.data.status) setProjects(res.data.data);
        } catch (e) { /* ignore */ }
    };

    const loadSkills = async () => {
        try {
            const res = await SkillsAPI.list();
            if (res.data.status) setSkills(res.data.data);
        } catch (e) { /* ignore */ }
    };

    const loadRequirements = async (pid) => {
        setLoading(true);
        try {
            const res = await ProjectsAPI.requirements.list(pid);
            if (res.data.status) setRequirements(res.data.data);
        } catch (e) {
            setError("Failed to load requirements.");
        } finally {
            setLoading(false);
        }
    };

    const openAdd = () => {
        setEditReq(null);
        setForm({ skill_id: "", required_proficiency: "INTERMEDIATE", required_count: 1, is_mandatory: 1 });
        setTouched({});
        setError("");
        setShowModal(true);
    };

    const openEdit = (r) => {
        setEditReq(r);
        setForm({
            skill_id: r.skill_id,
            required_proficiency: r.required_proficiency,
            required_count: r.required_count,
            is_mandatory: r.is_mandatory ? 1 : 0,
        });
        setTouched({});
        setError("");
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setTouched({ skill_id: true });
        if (!form.skill_id) { setError("Please select a skill."); return; }

        setSaving(true);
        try {
            let res;
            if (editReq) {
                res = await ProjectsAPI.requirements.update({
                    requirement_id: editReq.requirement_id,
                    ...form,
                });
            } else {
                res = await ProjectsAPI.requirements.create({
                    project_id: selectedProject,
                    ...form,
                });
            }
            if (res.data.status) {
                setSuccess(res.data.message);
                setShowModal(false);
                loadRequirements(selectedProject);
            } else {
                setError(res.data.message);
            }
        } catch (e) {
            setError("Operation failed.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setSaving(true);
        try {
            const res = await ProjectsAPI.requirements.delete({ requirement_id: deleteId });
            if (res.data.status) {
                setSuccess("Requirement deleted.");
                setShowConfirm(false);
                loadRequirements(selectedProject);
            } else {
                setError(res.data.message);
            }
        } catch (e) {
            setError("Delete failed.");
        } finally {
            setSaving(false);
        }
    };

    const usedSkillIds = requirements.map((r) => parseInt(r.skill_id));
    const availableSkills = editReq
        ? skills
        : skills.filter((s) => !usedSkillIds.includes(parseInt(s.skill_id)));

    const currentProject = projects.find((p) => p.project_id === parseInt(selectedProject));

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Project Requirements</h1>
                    <p className="page-subtitle">Define required skills for each project</p>
                </div>
            </div>

            {success && <div className="alert alert-success">✓ {success}</div>}
            {error && <div className="alert alert-error">⚠ {error}</div>}

            {/* Project selector */}
            <div className="card" style={{ marginBottom: "20px" }}>
                <div className="card-body">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Select Project</label>
                        <select
                            id="project-selector"
                            className="form-control"
                            value={selectedProject}
                            onChange={(e) => { setSelectedProject(e.target.value); setSuccess(""); setError(""); }}
                            style={{ maxWidth: "480px" }}
                        >
                            <option value="">— Choose a project —</option>
                            {projects.map((p) => (
                                <option key={p.project_id} value={p.project_id}>
                                    {p.project_code} — {p.project_name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {currentProject && (
                        <div style={{ display: "flex", gap: "16px", marginTop: "12px", flexWrap: "wrap" }}>
                            <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                                Team size: <strong style={{ color: "var(--text-primary)" }}>
                                    {currentProject.min_team_size}–{currentProject.max_team_size} members
                                </strong>
                            </span>
                            <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>
                                Status: <Badge text={currentProject.status} />
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {selectedProject ? (
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">
                            Requirements for {currentProject?.project_name} ({requirements.length})
                        </span>
                        <button id="add-req-btn" className="btn btn-primary btn-sm" onClick={openAdd}>
                            + Add Skill Requirement
                        </button>
                    </div>
                    <div className="table-container">
                        {loading ? (
                            <Loading message="Loading requirements..." />
                        ) : requirements.length === 0 ? (
                            <EmptyState
                                icon="📋"
                                title="No requirements defined"
                                subtitle="Add required skills for this project before generating teams"
                                action={<button className="btn btn-primary" onClick={openAdd}>+ Add Skill Requirement</button>}
                            />
                        ) : (
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Skill</th>
                                        <th>Required Proficiency</th>
                                        <th>Count</th>
                                        <th>Type</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {requirements.map((r, idx) => (
                                        <tr key={r.requirement_id}>
                                            <td style={{ color: "var(--text-muted)", fontSize: "12px" }}>{idx + 1}</td>
                                            <td style={{ fontWeight: 600 }}>{r.skill_name}</td>
                                            <td><Badge text={r.required_proficiency} /></td>
                                            <td>{r.required_count} student(s)</td>
                                            <td>
                                                {r.is_mandatory ? (
                                                    <span className="badge badge-red">Mandatory</span>
                                                ) : (
                                                    <span className="badge badge-amber">Optional</span>
                                                )}
                                            </td>
                                            <td>
                                                <div className="table-actions">
                                                    <button
                                                        id={`edit-req-${r.requirement_id}`}
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={() => openEdit(r)}
                                                    >✏️ Edit</button>
                                                    <button
                                                        id={`delete-req-${r.requirement_id}`}
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => { setDeleteId(r.requirement_id); setShowConfirm(true); }}
                                                    >🗑️ Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            ) : (
                <div className="card card-body text-center" style={{ padding: "48px 24px" }}>
                    <div style={{ fontSize: "40px", marginBottom: "12px" }}>👈</div>
                    <h3 style={{ color: "var(--text-primary)", marginBottom: "6px" }}>Select a project to view requirements</h3>
                    <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>Choose a project from the dropdown above to add or manage skill requirements.</p>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal modal-md" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">{editReq ? "Edit Requirement" : "Add Requirement"}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            {error && <div className="alert alert-error">{error}</div>}
                            <form id="req-form" onSubmit={handleSave} noValidate>
                                <div className="form-group">
                                    <label className="form-label">Skill *</label>
                                    <select
                                        className={`form-control ${touched.skill_id && !form.skill_id ? "error" : ""}`}
                                        value={form.skill_id}
                                        onChange={(e) => setForm({ ...form, skill_id: e.target.value })}
                                        disabled={!!editReq}
                                    >
                                        <option value="">— Select skill —</option>
                                        {availableSkills.map((s) => (
                                            <option key={s.skill_id} value={s.skill_id}>{s.skill_name} ({s.skill_category})</option>
                                        ))}
                                    </select>
                                    {touched.skill_id && !form.skill_id && (
                                        <div className="form-error">⚠ Skill selection is required</div>
                                    )}
                                </div>
                                <div className="form-group" style={{ marginTop: "12px" }}>
                                    <label className="form-label">Required Proficiency Level</label>
                                    <select
                                        className="form-control"
                                        value={form.required_proficiency}
                                        onChange={(e) => setForm({ ...form, required_proficiency: e.target.value })}
                                    >
                                        {PROFICIENCY.map((p) => <option key={p} value={p}>{p}</option>)}
                                    </select>
                                </div>
                                <div className="form-group" style={{ marginTop: "12px" }}>
                                    <label className="form-label">Required Count (Students)</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        value={form.required_count}
                                        onChange={(e) => setForm({ ...form, required_count: parseInt(e.target.value) || 1 })}
                                        min={1}
                                        max={10}
                                    />
                                </div>
                                <div className="form-group" style={{ marginTop: "12px" }}>
                                    <label className="form-label">Requirement Type</label>
                                    <select
                                        className="form-control"
                                        value={form.is_mandatory}
                                        onChange={(e) => setForm({ ...form, is_mandatory: parseInt(e.target.value) })}
                                    >
                                        <option value={1}>Mandatory (Must have)</option>
                                        <option value={0}>Optional (Nice to have)</option>
                                    </select>
                                </div>

                                <div className="modal-footer" style={{ marginTop: "20px" }}>
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button id="save-req-btn" type="submit" className="btn btn-primary" disabled={saving || !form.skill_id}>
                                        {saving ? "Saving..." : editReq ? "Update Requirement" : "Add Requirement"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirm Delete */}
            {showConfirm && (
                <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
                    <div className="modal confirm-dialog" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-body" style={{ paddingTop: "32px" }}>
                            <div className="confirm-icon">🗑️</div>
                            <h3 style={{ textAlign: "center", marginBottom: "8px", color: "var(--text-primary)" }}>Delete Requirement?</h3>
                            <p className="confirm-text">This will remove this skill requirement from the project.</p>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowConfirm(false)}>Cancel</button>
                            <button id="confirm-delete-req-btn" className="btn btn-danger" onClick={handleDelete} disabled={saving}>
                                {saving ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Requirements;
