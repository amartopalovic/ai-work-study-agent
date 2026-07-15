import api from "./client.js";

export const getTimeLogs = (params) => api.get("/time-logs", { params }).then((r) => r.data);
export const createTimeLog = (data) => api.post("/time-logs", data).then((r) => r.data);
export const updateTimeLog = (id, data) => api.patch(`/time-logs/${id}`, data).then((r) => r.data);
export const deleteTimeLog = (id) => api.delete(`/time-logs/${id}`);
