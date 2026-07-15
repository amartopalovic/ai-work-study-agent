import api from "./client.js";

export const getReflections = () => api.get("/reflections").then((r) => r.data);
export const createReflection = (data) => api.post("/reflections", data).then((r) => r.data);
export const deleteReflection = (id) => api.delete(`/reflections/${id}`);
