import React, { useState } from "react";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Skills from "./pages/Skills";
import Projects from "./pages/Projects";
import Requirements from "./pages/Requirements";
import TeamFormation from "./pages/TeamFormation";
import Teams from "./pages/Teams";

const AppLayout = ({ children }) => {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

    return (
        <div className="app-layout">
            <Sidebar
                collapsed={sidebarCollapsed}
                onToggle={() => setSidebarCollapsed((c) => !c)}
            />
            <main className={`main-content${sidebarCollapsed ? " sidebar-collapsed" : ""}`}>
                {children}
            </main>
        </div>
    );
};

const PrivateRoute = ({ element }) => {
    const user = localStorage.getItem("tb_user");
    return user ? element : <Navigate to="/login" replace />;
};

const App = () => (
    <Router>
        <Routes>
            <Route path="/login" element={<Login />} />

            <Route
                path="/dashboard"
                element={
                    <PrivateRoute
                        element={
                            <AppLayout>
                                <Dashboard />
                            </AppLayout>
                        }
                    />
                }
            />
            <Route
                path="/students"
                element={
                    <PrivateRoute
                        element={
                            <AppLayout>
                                <Students />
                            </AppLayout>
                        }
                    />
                }
            />
            <Route
                path="/skills"
                element={
                    <PrivateRoute
                        element={
                            <AppLayout>
                                <Skills />
                            </AppLayout>
                        }
                    />
                }
            />
            <Route
                path="/projects"
                element={
                    <PrivateRoute
                        element={
                            <AppLayout>
                                <Projects />
                            </AppLayout>
                        }
                    />
                }
            />
            <Route
                path="/requirements"
                element={
                    <PrivateRoute
                        element={
                            <AppLayout>
                                <Requirements />
                            </AppLayout>
                        }
                    />
                }
            />
            <Route
                path="/team-formation"
                element={
                    <PrivateRoute
                        element={
                            <AppLayout>
                                <TeamFormation />
                            </AppLayout>
                        }
                    />
                }
            />
            <Route
                path="/teams"
                element={
                    <PrivateRoute
                        element={
                            <AppLayout>
                                <Teams />
                            </AppLayout>
                        }
                    />
                }
            />

            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    </Router>
);

export default App;
