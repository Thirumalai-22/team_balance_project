import React, { useState, useEffect, useCallback } from "react";
import { Projects as ProjectsAPI } from "../services/api";
import Loading, { EmptyState } from "../components/Loading";
import Badge from "../components/Badge";

const PROJECT_STATUSES = ["OPEN", "TEAM_FORMATION", "COMPLETED"];

const defaultForm = {
    project_id: null,
    project_code: "",
    project_name: "",
    description: "",
    min_team_size: 2,
    max_team_size: 5,
    status: "OPEN",
};

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(defaultForm);
    const [touched, setTouched] = useState({});
    const [deleteId, setDeleteId] = useState(null);
    const [showConfirm, setShowConfirm] = useState(false);

    const loadProjects = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (filterStatus) params.status = filterStatus;
            const res = await ProjectsAPI.list(params);
            if (res.data.status) setProjects(res.data.data);
        } catch (e) {
            setError("Failed to load projects.");
        } finally {
            setLoading(false);
        }
    }, [filterStatus]);

    useEffect(() => { loadProjects(); }, [loadProjects]);

    const filtered = projects.filter((p) =>
        p.project_name.toLowerCase().includes(search.toLowerCase()) ||
        p.project_code.toLowerCase().includes(search.toLowerCase())
    );

    const getErrors = () => {
        const errs = {};
        if (!form.project_code.trim()) errs.project_code = "Project code is required";
        if (!form.project_name.trim()) errs.project_name = "Project name is required";
        if (!form.min_team_size || form.min_team_size < 1) errs.min_team_size = "Min size required";
        if (!form.max_team_size || form.max_team_size < 1) errs.max_team_size = "Max size required";
        if (parseInt(form.min_team_size) > parseInt(form.max_team_size))
            errs.max_team_size = "Max size must be ≥ Min size";
        return errs;
    };

    const errors = getErrors();
    const isFormInvalid = Object.keys(errors).length > 0;

    const handleBlur = (field) => {
        setTouched((prev) => ({ ...prev, [field]: true }));
    };

    const openAdd = () => {
        setForm({ ...defaultForm });
        setTouched({});
        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const openEdit = (p) => {
        setForm({
            project_id: p.project_id,
            project_code: p.project_code,
            project_name: p.project_name,
            description: p.description || "",
            min_team_size: p.min_team_size,
            max_team_size: p.max_team_size,
            status: p.status || "OPEN",
        });
        setTouched({});
        setError("");
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setTouched({ project_code: true, project_name: true, min_team_size: true, max_team_size: true });
        if (isFormInvalid) return;

        setSaving(true);
        try {
            const res = form.project_id
                ? await ProjectsAPI.update(form)
                : await ProjectsAPI.create(form);
            if (res.data.status) {
                setSuccess(res.data.message);
                setShowModal(false);
                loadProjects();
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
            const res = await ProjectsAPI.delete({ project_id: deleteId });
            if (res.data.status) {
                setSuccess("Project deleted.");
                setShowConfirm(false);
                loadProjects();
            } else {
                setError(res.data.message);
            }
        } catch (e) {
            setError("Delete failed.");
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Projects</h1>
                    <p className="page-subtitle">Create and manage projects for team formation</p>
                </div>
                <button id="add-project-btn" className="btn btn-primary" onClick={openAdd}>
                    + New Project
                </button>
            </div>

            {success && <div className="alert alert-success">✓ {success}</div>}
            {error && <div className="alert alert-error">⚠ {error}</div>}

            <div className="search-filter-bar">
                <div className="search-input-wrap">
                    <span className="search-icon">🔍</span>
                    <input
                        className="form-control"
                        placeholder="Search projects..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select className="form-control filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                    <option value="">All Statuses</option>
                    {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            <div className="card">
                <div className="card-header">
                    <span className="card-title">Projects ({filtered.length})</span>
                </div>
                <div className="table-container">
                    {loading ? (
                        <Loading message="Loading projects..." />
                    ) : filtered.length === 0 ? (
                        <EmptyState icon="📁" title="No projects found" subtitle="Create your first project" />
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Code</th>
                                    <th>Project Name</th>
                                    <th>Team Size</th>
                                    <th>Requirements</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((p, idx) => (
                                    <tr key={p.project_id}>
                                        <td style={{ color: "var(--text-muted)", fontSize: "12px" }}>{idx + 1}</td>
                                        <td>
                                            <span style={{ fontFamily: "monospace", fontWeight: 600, color: "var(--indigo-400)" }}>
                                                {p.project_code}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{p.project_name}</div>
                                            <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{p.description}</div>
                                        </td>
                                        <td>{p.min_team_size} - {p.max_team_size} members</td>
                                        <td>
                                            {p.requirements && p.requirements.length > 0 ? (
                                                <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                                                    {p.requirements.map((r) => (
                                                        <span key={r.requirement_id} className="tag tag-indigo" style={{ fontSize: "11px" }}>
                                                            {r.skill_name}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>No requirements</span>
                                            )}
                                        </td>
                                        <td><Badge text={p.status} /></td>
                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    id={`edit-project-${p.project_id}`}
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => openEdit(p)}
                                                >✏️ Edit</button>
                                                <button
                                                    id={`delete-project-${p.project_id}`}
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => { setDeleteId(p.project_id); setShowConfirm(true); }}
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

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal modal-md" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">{form.project_id ? "Edit Project" : "New Project"}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            {error && <div className="alert alert-error">{error}</div>}
                            <form id="project-form" onSubmit={handleSave} noValidate>
                                <div className="form-group">
                                    <label className="form-label">Project Code *</label>
                                    <input
                                        className={`form-control ${touched.project_code && errors.project_code ? "error" : ""}`}
                                        name="project_code"
                                        value={form.project_code}
                                        onChange={handleChange}
                                        onBlur={() => handleBlur("project_code")}
                                        placeholder="e.g. TB001"
                                        disabled={!!form.project_id}
                                    />
                                    {touched.project_code && errors.project_code && (
                                        <div className="form-error">⚠ {errors.project_code}</div>
                                    )}
                                </div>
                                <div className="form-group" style={{ marginTop: "12px" }}>
                                    <label className="form-label">Project Name *</label>
                                    <input
                                        className={`form-control ${touched.project_name && errors.project_name ? "error" : ""}`}
                                        name="project_name"
                                        value={form.project_name}
                                        onChange={handleChange}
                                        onBlur={() => handleBlur("project_name")}
                                        placeholder="e.g. Smart Agriculture Monitoring"
                                    />
                                    {touched.project_name && errors.project_name && (
                                        <div className="form-error">⚠ {errors.project_name}</div>
                                    )}
                                </div>
                                <div className="form-group" style={{ marginTop: "12px" }}>
                                    <label className="form-label">Description</label>
                                    <textarea
                                        className="form-control"
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        rows={3}
                                        placeholder="Project overview..."
                                    />
                                </div>
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "12px" }}>
                                    <div className="form-group">
                                        <label className="form-label">Min Team Size</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            name="min_team_size"
                                            value={form.min_team_size}
                                            onChange={handleChange}
                                            min={1}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Max Team Size</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            name="max_team_size"
                                            value={form.max_team_size}
                                            onChange={handleChange}
                                            min={1}
                                        />
                                    </div>
                                </div>
                                {form.project_id && (
                                    <div className="form-group" style={{ marginTop: "12px" }}>
                                        <label className="form-label">Status</label>
                                        <select className="form-control" name="status" value={form.status} onChange={handleChange}>
                                            {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>
                                )}
                                <div className="modal-footer" style={{ marginTop: "20px" }}>
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button
                                        id="save-project-btn"
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={saving || (Object.keys(touched).length > 0 && isFormInvalid)}
                                    >
                                        {saving ? "Saving..." : form.project_id ? "Update Project" : "Create Project"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirm */}
            {showConfirm && (
                <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
                    <div className="modal confirm-dialog" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-body" style={{ paddingTop: "32px" }}>
                            <div className="confirm-icon">🗑️</div>
                            <h3 style={{ textAlign: "center", marginBottom: "8px", color: "var(--text-primary)" }}>Delete Project?</h3>
                            <p className="confirm-text">This will remove the project and its requirements.</p>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowConfirm(false)}>Cancel</button>
                            <button id="confirm-delete-project-btn" className="btn btn-danger" onClick={handleDelete} disabled={saving}>
                                {saving ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Projects;
