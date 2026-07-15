import api from "./client.js";

export const sendMessage = (message) => api.post("/ai/message", { message }).then((r) => r.data);
export const getWeeklyReport = () => api.get("/ai/weekly-report").then((r) => r.data);
export const generateRoadmap = (goal) => api.post("/ai/roadmap", { goal }).then((r) => r.data);
