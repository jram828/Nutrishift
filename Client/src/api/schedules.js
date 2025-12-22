// Client/src/api/schedules.js
import axiosClient from "./axiosClient";

export const fetchStores = () => axiosClient.get("/stores");

export const fetchStoreEmployees = (storeId) =>
  axiosClient.get(`/employees/${storeId}`);
export const generateSchedule = (payload) =>
  axiosClient.post("/schedule/generate", payload);
export const publishSchedule = (id) =>
  axiosClient.put(`/schedule/${id}/publish`);
export const seed = () => axiosClient.post('/seed');
