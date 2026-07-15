import api from "./client.js";

export const getHabits = () => api.get("/habits").then((r) => r.data);
export const createHabit = (data) => api.post("/habits", data).then((r) => r.data);
export const logHabit = (data) => api.post("/habits/log", data).then((r) => r.data);
export const updateHabit = (id, data) => api.patch(`/habits/${id}`, data).then((r) => r.data);
export const deleteHabit = (id) => api.delete(`/habits/${id}`);
