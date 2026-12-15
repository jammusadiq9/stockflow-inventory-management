
import api from "./api";

// Get Pending Staff
export const getPendingStaff = async () => {
  const response = await api.get("/users/pending-staff");
  return response.data;
};

// Approve Staff
export const approveStaff = async (userId) => {
  const response = await api.patch(`/users/${userId}/approve`);
  return response.data;
};

// Reject Staff
export const rejectStaff = async (userId) => {
  const response = await api.delete(`/users/${userId}/reject`);
  return response.data;
};
