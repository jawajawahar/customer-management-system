import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8080/api",
});

export const getCustomers = () => API.get("/customers");
export const getCustomer = (id) => API.get(`/customers/${id}`);
export const createCustomer = (data) => API.post("/customers", data);
export const updateCustomer = (id, data) => API.put(`/customers/${id}`, data);
export const searchCustomers = (name, nic) =>
  API.get(`/customers/search`, { params: { name, nic } });

export const bulkUpload = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return API.post("/bulk/upload", formData);
};

export const bulkUpdate = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return API.post("/bulk/update-advanced", formData);
};
