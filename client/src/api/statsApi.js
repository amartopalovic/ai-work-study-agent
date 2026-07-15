import api from "./client.js";

export const getDashboard = () => api.get("/stats/dashboard").then((r) => r.data);
export const getWeekly = () => api.get("/stats/weekly").then((r) => r.data);
export const getMonthly = () => api.get("/stats/monthly").then((r) => r.data);
export const getTopics = () => api.get("/stats/topics").then((r) => r.data);
export const getHabitChart = () => api.get("/stats/habits").then((r) => r.data);
export const getAchievements = () => api.get("/stats/achievements").then((r) => r.data);
