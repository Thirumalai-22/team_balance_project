import React, { useState, useEffect, useCallback } from "react";
import { Students as StudentsAPI } from "../services/api";
import Loading, { EmptyState } from "../components/Loading";
import Badge from "../components/Badge";

const EXPERIENCE_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];
const AVAILABILITY_OPTIONS = ["AVAILABLE", "UNAVAILABLE"];

const defaultForm = {
    student_id: null,
    register_number: "",
    full_name: "",
    email: "",
    year_of_study: 1,
    experience_level: "BEGINNER",
    availability: "AVAILABLE",
};

const Students = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    /* Filters */
    const [search, setSearch] = useState("");
    const [filterExp, setFilterExp] = useState("");
    const [filterAvail, setFilterAvail] = useState("");

    /* Modal & Form state */
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState(defaultForm);
    const [touched, setTouched] = useState({});
    const [deleteId, setDeleteId] = useState(null);
    const [showConfirm, setShowConfirm] = useState(false);

    const loadStudents = useCallback(async () => {
        setLoading(true);
        try {
            const params = {};
            if (search) params.search = search;
            if (filterExp) params.experience = filterExp;
            if (filterAvail) params.availability = filterAvail;

            const res = await StudentsAPI.list(params);
            if (res.data.status) {
                setStudents(res.data.data);
            }
        } catch (e) {
            setError("Failed to load students.");
        } finally {
            setLoading(false);
        }
    }, [search, filterExp, filterAvail]);

    useEffect(() => {
        loadStudents();
    }, [loadStudents]);

    /* Validation (AngularJS style touched / invalid state tracking) */
    const getErrors = () => {
        const errs = {};
        if (!form.register_number.trim()) errs.register_number = "Register number is required";
        if (!form.full_name.trim()) errs.full_name = "Full name is required";
        if (!form.email.trim()) errs.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = "Invalid email format";
        if (!form.year_of_study || form.year_of_study < 1 || form.year_of_study > 4)
            errs.year_of_study = "Year of study must be 1-4";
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
            student_id: s.student_id,
            register_number: s.register_number,
            full_name: s.full_name,
            email: s.email,
            year_of_study: s.year_of_study || 1,
            experience_level: s.experience_level || "BEGINNER",
            availability: s.availability || "AVAILABLE",
        });
        setTouched({});
        setError("");
        setSuccess("");
        setShowModal(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        // Mark all fields touched
        setTouched({
            register_number: true,
            full_name: true,
            email: true,
            year_of_study: true,
        });

        if (isFormInvalid) return;

        setSaving(true);
        try {
            const res = form.student_id
                ? await StudentsAPI.update(form)
                : await StudentsAPI.create(form);

            if (res.data.status) {
                setSuccess(res.data.message);
                setShowModal(false);
                loadStudents();
            } else {
                setError(res.data.message);
            }
        } catch (e) {
            setError("Operation failed. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = (id) => {
        setDeleteId(id);
        setShowConfirm(true);
    };

    const handleDelete = async () => {
        setSaving(true);
        try {
            const res = await StudentsAPI.delete({ student_id: deleteId });
            if (res.data.status) {
                setSuccess("Student deleted successfully.");
                setShowConfirm(false);
                loadStudents();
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
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <div className="page-container">
            <div className="page-header">
                <div>
                    <h1 className="page-title">Students</h1>
                    <p className="page-subtitle">Manage student records and availability</p>
                </div>
                <button id="add-student-btn" className="btn btn-primary" onClick={openAdd}>
                    + Add Student
                </button>
            </div>

            {success && <div className="alert alert-success">✓ {success}</div>}
            {error && <div className="alert alert-error">⚠ {error}</div>}

            {/* Search & Filters */}
            <div className="search-filter-bar">
                <div className="search-input-wrap">
                    <span className="search-icon">🔍</span>
                    <input
                        className="form-control"
                        placeholder="Search name or register number..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="form-control filter-select"
                    value={filterExp}
                    onChange={(e) => setFilterExp(e.target.value)}
                >
                    <option value="">All Experience</option>
                    {EXPERIENCE_LEVELS.map((l) => (
                        <option key={l} value={l}>{l}</option>
                    ))}
                </select>
                <select
                    className="form-control filter-select"
                    value={filterAvail}
                    onChange={(e) => setFilterAvail(e.target.value)}
                >
                    <option value="">All Availability</option>
                    {AVAILABILITY_OPTIONS.map((a) => (
                        <option key={a} value={a}>{a}</option>
                    ))}
                </select>
            </div>

            {/* Table */}
            <div className="card">
                <div className="card-header">
                    <span className="card-title">
                        Students ({students.length})
                    </span>
                </div>
                <div className="table-container">
                    {loading ? (
                        <Loading message="Loading students..." />
                    ) : students.length === 0 ? (
                        <EmptyState
                            icon="👥"
                            title="No students found"
                            subtitle="Add your first student to get started"
                            action={
                                <button className="btn btn-primary" onClick={openAdd}>
                                    + Add Student
                                </button>
                            }
                        />
                    ) : (
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Register No.</th>
                                    <th>Name & Email</th>
                                    <th>Year</th>
                                    <th>Experience</th>
                                    <th>Availability</th>
                                    <th>Skills</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map((s, idx) => (
                                    <tr key={s.student_id}>
                                        <td style={{ color: "var(--text-muted)", fontSize: "12px" }}>{idx + 1}</td>
                                        <td>
                                            <span style={{ fontFamily: "monospace", fontWeight: 600, color: "var(--indigo-400)" }}>
                                                {s.register_number}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{s.full_name}</div>
                                            <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{s.email}</div>
                                        </td>
                                        <td>Year {s.year_of_study}</td>
                                        <td><Badge text={s.experience_level} /></td>
                                        <td><Badge text={s.availability} /></td>
                                        <td>
                                            {s.skills && s.skills.length > 0 ? (
                                                <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                                                    {s.skills.map((sk) => (
                                                        <span key={sk.skill_id} className="tag tag-indigo" style={{ fontSize: "11px" }}>
                                                            {sk.skill_name} ({sk.proficiency[0]})
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>No skills assigned</span>
                                            )}
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    id={`edit-student-${s.student_id}`}
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => openEdit(s)}
                                                    title="Edit student"
                                                >
                                                    ✏️ Edit
                                                </button>
                                                <button
                                                    id={`delete-student-${s.student_id}`}
                                                    className="btn btn-danger btn-sm"
                                                    onClick={() => confirmDelete(s.student_id)}
                                                    title="Delete student"
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal modal-md" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">
                                {form.student_id ? "Edit Student" : "Add New Student"}
                            </h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            {error && <div className="alert alert-error">{error}</div>}
                            <form id="student-form" onSubmit={handleSave} noValidate>
                                <div className="form-group">
                                    <label className="form-label">Register Number *</label>
                                    <input
                                        className={`form-control ${touched.register_number && errors.register_number ? "error" : ""}`}
                                        name="register_number"
                                        value={form.register_number}
                                        onChange={handleChange}
                                        onBlur={() => handleBlur("register_number")}
                                        placeholder="e.g. MCA001"
                                        disabled={!!form.student_id}
                                    />
                                    {touched.register_number && errors.register_number && (
                                        <div className="form-error">⚠ {errors.register_number}</div>
                                    )}
                                </div>
                                <div className="form-group" style={{ marginTop: "12px" }}>
                                    <label className="form-label">Full Name *</label>
                                    <input
                                        className={`form-control ${touched.full_name && errors.full_name ? "error" : ""}`}
                                        name="full_name"
                                        value={form.full_name}
                                        onChange={handleChange}
                                        onBlur={() => handleBlur("full_name")}
                                        placeholder="Student full name"
                                    />
                                    {touched.full_name && errors.full_name && (
                                        <div className="form-error">⚠ {errors.full_name}</div>
                                    )}
                                </div>
                                <div className="form-group" style={{ marginTop: "12px" }}>
                                    <label className="form-label">Email *</label>
                                    <input
                                        className={`form-control ${touched.email && errors.email ? "error" : ""}`}
                                        name="email"
                                        type="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        onBlur={() => handleBlur("email")}
                                        placeholder="student@example.com"
                                    />
                                    {touched.email && errors.email && (
                                        <div className="form-error">⚠ {errors.email}</div>
                                    )}
                                </div>
                                <div className="form-group" style={{ marginTop: "12px" }}>
                                    <label className="form-label">Year of Study</label>
                                    <select
                                        className="form-control"
                                        name="year_of_study"
                                        value={form.year_of_study}
                                        onChange={handleChange}
                                    >
                                        <option value={1}>Year 1</option>
                                        <option value={2}>Year 2</option>
                                    </select>
                                </div>
                                <div className="form-group" style={{ marginTop: "12px" }}>
                                    <label className="form-label">Experience Level</label>
                                    <select
                                        className="form-control"
                                        name="experience_level"
                                        value={form.experience_level}
                                        onChange={handleChange}
                                    >
                                        {EXPERIENCE_LEVELS.map((l) => (
                                            <option key={l} value={l}>{l}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group" style={{ marginTop: "12px" }}>
                                    <label className="form-label">Availability</label>
                                    <select
                                        className="form-control"
                                        name="availability"
                                        value={form.availability}
                                        onChange={handleChange}
                                    >
                                        {AVAILABILITY_OPTIONS.map((a) => (
                                            <option key={a} value={a}>{a}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="modal-footer" style={{ marginTop: "20px" }}>
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => setShowModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        id="save-student-btn"
                                        type="submit"
                                        className="btn btn-primary"
                                        disabled={saving || (Object.keys(touched).length > 0 && isFormInvalid)}
                                    >
                                        {saving ? "Saving..." : form.student_id ? "Update Student" : "Save Student"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirm Delete Modal */}
            {showConfirm && (
                <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
                    <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">Confirm Delete</h3>
                            <button className="modal-close" onClick={() => setShowConfirm(false)}>✕</button>
                        </div>
                        <div className="modal-body">
                            <p style={{ color: "var(--text-secondary)" }}>
                                Are you sure you want to delete this student?
                            </p>
                            <div className="modal-footer" style={{ marginTop: "16px" }}>
                                <button className="btn btn-secondary" onClick={() => setShowConfirm(false)}>
                                    Cancel
                                </button>
                                <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>
                                    {saving ? "Deleting..." : "Delete"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Students;
