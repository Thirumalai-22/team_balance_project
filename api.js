/*
    TeamBalance — Centralized API Configuration
*/

import axios from "axios";

const API_BASE = "http://localhost/OSF%20Project/Team_Balance_Project/backend/api";

const api = axios.create({
    baseURL: API_BASE,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 15000,
});

export const Auth = {
    login: (data) => api.post("/auth/login.php", data),
};

export const Dashboard = {
    stats: () => api.get("/dashboard/stats.php"),
};

export const Students = {
    list: (params = {}) => api.get("/students/list.php", { params }),
    create: (data) => api.post("/students/create.php", data),
    update: (data) => api.post("/students/update.php", data),
    delete: (data) => api.post("/students/delete.php", data),
    skills: {
        list: (student_id) => api.get("/students/skills/list.php", { params: { student_id } }),
        assign: (data) => api.post("/students/skills/assign.php", data),
        remove: (data) => api.post("/students/skills/remove.php", data),
    },
};

export const Skills = {
    list: (params = {}) => api.get("/skills/list.php", { params }),
    create: (data) => api.post("/skills/create.php", data),
    update: (data) => api.post("/skills/update.php", data),
    delete: (data) => api.post("/skills/delete.php", data),
};

export const Projects = {
    list: (params = {}) => api.get("/projects/list.php", { params }),
    create: (data) => api.post("/projects/create.php", data),
    update: (data) => api.post("/projects/update.php", data),
    delete: (data) => api.post("/projects/delete.php", data),
    requirements: {
        list: (project_id) => api.get("/projects/requirements/list.php", { params: { project_id } }),
        create: (data) => api.post("/projects/requirements/create.php", data),
        update: (data) => api.post("/projects/requirements/update.php", data),
        delete: (data) => api.post("/projects/requirements/delete.php", data),
    },
};

export const Teams = {
    list: (params = {}) => api.get("/teams/list.php", { params }),
    generate: (data) => api.post("/teams/generate.php", data),
};

export default api;
