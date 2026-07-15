import api from "./client.js";

export const getGoals = () => api.get("/goals").then((r) => r.data);
export const createGoal = (data) => api.post("/goals", data).then((r) => r.data);
export const updateGoal = (id, data) => api.patch(`/goals/${id}`, data).then((r) => r.data);
export const deleteGoal = (id) => api.delete(`/goals/${id}`);
