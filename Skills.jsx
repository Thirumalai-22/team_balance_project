import React, { useState, useEffect, useCallback } from "react";
import { Skills as SkillsAPI } from "../services/api";
import Loading, { EmptyState } from "../components/Loading";
import Badge from "../components/Badge";

const CATEGORIES = ["PROGRAMMING", "DATABASE", "WEB", "DESIGN", "TESTING", "COMMUNICATION", "OTHER"];

const defaultForm = {
    skill_id: null,
    skill_name: "",
    skill_category: "PROGRAMMING",
    status: "ACTIVE",
};

const Skills = () => {
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [filterCat, setFilterCat] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(defaultForm);
    const [touched, setTouched] = useState({});
    const [deleteId, setDeleteId] = useState(null);
    const [showConfirm, setShowConfirm] = useState(false);

    const loadSkills = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (filterCat) params.category = filterCat;
            const res = await SkillsAPI.list(params);
            if (res.data.status) setSkills(res.data.data);
        } catch (e) {
            setError("Failed to load skills.");
        } finally {
            setLoading(false);
        }
    }, [filterCat]);

    useEffect(() => { loadSkills(); }, [loadSkills]);

    const filtered = skills.filter((s) =>
        s.skill_name.toLowerCase().includes(search.toLowerCase())
    );

    const getErrors = () => {
        const errs = {};
        if (!form.skill_name.trim()) errs.skill_name = "Skill name is required";
        if (!form.skill_category) errs.skill_category = "Category is required";
        return errs;
    };

    const errors = getErrors();
    const isFormInvalid = Object.keys(errors).length > 0;

    const handleBlur = (field) => {
        setTouched((prev) => ({ ...prev, [field]: true }));
    };

    const openAdd = () => {
        setForm(defaultForm);
        setTouched({});
        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const openEdit = (s) => {
        setForm({
            skill_id: s.skill_id,
            skill_name: s.skill_name,
            skill_category: s.skill_category,
            status: s.status || "ACTIVE",
        });
        setTouched({});
        setError("");
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setTouched({ skill_name: true });
        if (isFormInvalid) return;

        setSaving(true);
        try {
            const res = form.skill_id
                ? await SkillsAPI.update(form)
                : await SkillsAPI.create(form);
            if (res.data.status) {
                setSuccess(res.data.message);
                setShowModal(false);
                loadSkills();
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
            const res = await SkillsAPI.delete({ skill_id: deleteId });
            if (res.data.status) {
                setSuccess("Skill deleted.");
                setShowConfirm(false);
                loadSkills();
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
                    <h1 className="page-title">Skills</h1>
                    <p className="page-subtitle">Manage skills repository</p>
                </div>
                <button id="add-skill-btn" className="btn btn-primary" onClick={openAdd}>
                    + Add Skill
                </button>
            </div>

            {success && <div className="alert alert-success">✓ {success}</div>}
            {error && <div className="alert alert-error">⚠ {error}</div>}

            <div className="search-filter-bar">
                <div className="search-input-wrap">
                    <span className="search-icon">🔍</span>
                    <input
                        className="form-control"
                        placeholder="Search skills..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="form-control filter-select"
                    value={filterCat}
                    onChange={(e) => setFilterCat(e.target.value)}
                >
                    <option value="">All Categories</option>
                    {CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                    ))}
                </select>
            </div>

            <div className="card">
                <div className="card-header">
                    <span className="card-title">Skills ({filtered.length})</span>
                </div>
                <div className="table-container">
                    {loading ? (
                        <Loading message="Loading skills..." />
                    ) : filtered.length === 0 ? (
                        <EmptyState icon="🎯" title="No skills found" subtitle="Add skills to get started" />
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Skill Name</th>
                                    <th>Category</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((s, idx) => (
                                    <tr key={s.skill_id}>
                                        <td style={{ color: "var(--text-muted)", fontSize: "12px" }}>{idx + 1}</td>
                                        <td style={{ fontWeight: 600 }}>{s.skill_name}</td>
                                        <td><Badge text={s.skill_category} /></td>
                                        <td><Badge text={s.status} /></td>
                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    id={`edit-skill-${s.skill_id}`}
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => openEdit(s)}
                                                >✏️ Edit</button>
                                                <button
                                                    id={`delete-skill-${s.skill_id}`}
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => { setDeleteId(s.skill_id); setShowConfirm(true); }}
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
                            <h3 className="modal-title">{form.skill_id ? "Edit Skill" : "Add New Skill"}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            {error && <div className="alert alert-error">{error}</div>}
                            <form id="skill-form" onSubmit={handleSave} noValidate>
                                <div className="form-group">
                                    <label className="form-label">Skill Name *</label>
                                    <input
                                        className={`form-control ${touched.skill_name && errors.skill_name ? "error" : ""}`}
                                        name="skill_name"
                                        value={form.skill_name}
                                        onChange={handleChange}
                                        onBlur={() => handleBlur("skill_name")}
                                        placeholder="e.g. ReactJS, MySQL, Python"
                                    />
                                    {touched.skill_name && errors.skill_name && (
                                        <div className="form-error">⚠ {errors.skill_name}</div>
                                    )}
                                </div>
                                <div className="form-group" style={{ marginTop: "12px" }}>
                                    <label className="form-label">Category *</label>
                                    <select
                                        className="form-control"
                                        name="skill_category"
                                        value={form.skill_category}
                                        onChange={handleChange}
                                    >
                                        {CATEGORIES.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                </div>
                                {form.skill_id && (
                                    <div className="form-group" style={{ marginTop: "12px" }}>
                                        <label className="form-label">Status</label>
                                        <select className="form-control" name="status" value={form.status} onChange={handleChange}>
                                            <option value="ACTIVE">ACTIVE</option>
                                            <option value="INACTIVE">INACTIVE</option>
                                        </select>
                                    </div>
                                )}
                                <div className="modal-footer" style={{ marginTop: "20px" }}>
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                    <button
                                        id="save-skill-btn"
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={saving || (touched.skill_name && isFormInvalid)}
                                    >
                                        {saving ? "Saving..." : form.skill_id ? "Update Skill" : "Add Skill"}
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
                            <h3 style={{ textAlign: "center", marginBottom: "8px", color: "var(--text-primary)" }}>Delete Skill?</h3>
                            <p className="confirm-text">This will remove the skill from system.</p>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowConfirm(false)}>Cancel</button>
                            <button id="confirm-delete-skill-btn" className="btn btn-danger" onClick={handleDelete} disabled={saving}>
                                {saving ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Skills;
