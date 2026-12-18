import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Auth } from "../services/api";

const Login = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState({ username: "", password: "" });
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setError("");
    };

    const handleAutoFill = () => {
        setForm({ username: "admin", password: "admin123" });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.username.trim() || !form.password.trim()) {
            setError("Username and password are required.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const res = await Auth.login({
                username: form.username.trim(),
                password: form.password,
            });

            const data = res.data;

            if (data.status) {
                localStorage.setItem("tb_user", JSON.stringify(data.user));
                navigate("/dashboard");
            } else {
                setError(data.message || "Login failed.");
            }
        } catch (err) {
            if (err.response) {
                setError("Server error. Please check if XAMPP is running.");
            } else if (err.request) {
                setError("Cannot reach the server. Make sure XAMPP Apache and MySQL are running.");
            } else {
                setError("An unexpected error occurred.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-bg-decoration" />

            <div className="login-left">
                <div style={{ marginBottom: "48px" }}>
                    <div
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "12px",
                            marginBottom: "48px",
                        }}
                    >
                        <div className="login-logo-icon">TB</div>
                        <div>
                            <div style={{ fontSize: "20px", fontWeight: 800, color: "var(--text-primary)" }}>
                                TeamBalance
                            </div>
                            <div style={{ fontSize: "12px", color: "var(--text-muted)", letterSpacing: "0.5px" }}>
                                TEAM FORMATION SYSTEM
                            </div>
                        </div>
                    </div>

                    <h1
                        style={{
                            fontSize: "38px",
                            fontWeight: 800,
                            color: "var(--text-primary)",
                            lineHeight: 1.2,
                            marginBottom: "20px",
                            letterSpacing: "-1px",
                        }}
                    >
                        Smart Balanced<br />
                        <span
                            style={{
                                background: "linear-gradient(135deg, var(--indigo-400), var(--accent-violet))",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                            }}
                        >
                            Team Formation
                        </span>
                    </h1>

                    <p style={{ color: "var(--text-secondary)", fontSize: "15px", lineHeight: 1.7, maxWidth: "400px" }}>
                        Automatically create balanced student teams based on skills,
                        proficiency, experience levels, and project requirements
                        using a multi-factor scoring algorithm.
                    </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    {[
                        { icon: "⚡", text: "Automatic multi-factor team formation" },
                        { icon: "📊", text: "Explainable compatibility scoring (0–100%)" },
                        { icon: "🎯", text: "Skill-coverage aware distribution" },
                        { icon: "⚖️", text: "Experience level balancing across teams" },
                    ].map((f, i) => (
                        <div
                            key={i}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                padding: "12px 16px",
                                background: "rgba(255,255,255,0.04)",
                                borderRadius: "var(--radius-md)",
                                border: "1px solid var(--border-color)",
                            }}
                        >
                            <span style={{ fontSize: "18px" }}>{f.icon}</span>
                            <span style={{ fontSize: "13.5px", color: "var(--text-secondary)" }}>{f.text}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="login-right">
                <div className="login-card">

                    <div className="login-logo">
                        <div className="login-logo-icon">TB</div>
                        <div>
                            <div style={{ fontSize: "16px", fontWeight: 700, color: "var(--text-primary)" }}>
                                TeamBalance
                            </div>
                            <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                                Admin Portal
                            </div>
                        </div>
                    </div>
                    
                    <h2 className="login-heading">Welcome back</h2>
                    <p className="login-subheading">Sign in to manage team formation</p>

                    {error && (
                        <div className="alert alert-error" style={{ marginBottom: "20px" }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate>
                        <div className="form-group">
                            <label className="form-label" htmlFor="username">Username</label>
                            <input
                                id="username"
                                className="form-control"
                                type="text"
                                name="username"
                                value={form.username}
                                onChange={handleChange}
                                placeholder="Enter your username"
                                autoComplete="username"
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="password">Password</label>
                            <div className="password-input-wrap">
                                <input
                                    id="password"
                                    className="form-control"
                                    type={showPass ? "text" : "password"}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPass(!showPass)}
                                    tabIndex={-1}
                                >
                                    {showPass ? "🙈" : "👁️"}
                                </button>
                            </div>
                        </div>

                        <button
                            id="login-btn"
                            type="submit"
                            className="btn btn-primary login-btn"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <div className="spinner spinner-sm" />
                                    Signing in...
                                </>
                            ) : (
                                "Sign In →"
                            )}
                        </button>
                    </form>

                    <div
                        className="login-footer-note"
                        onClick={handleAutoFill}
                        style={{ cursor: "pointer", userSelect: "none" }}
                        title="Click to auto-fill admin credentials"
                    >
            
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
