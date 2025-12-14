// Client/src/api/schedules.js
import axiosClient from "./axiosClient";

export const fetchStores = () => axiosClient.get("/stores");
export const fetchStoreEmployees = (storeId) =>
  axiosClient.get(`/stores/${storeId}/employees`);
export const generateSchedule = (payload) =>
  axiosClient.post("/schedule/generate", payload);
export const publishSchedule = (id) =>
  axiosClient.put(`/schedule/${id}/publish`);
