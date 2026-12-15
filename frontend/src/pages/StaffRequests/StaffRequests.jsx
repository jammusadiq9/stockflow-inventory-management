
import { useEffect, useState } from "react";
import {
  getPendingStaff,
  approveStaff,
  rejectStaff,
} from "../../services/staffService";

import { UserCheck, UserX, RefreshCw, Users } from "lucide-react";
import "./StaffRequests.css";

function StaffRequests() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch Pending Staff
  const fetchStaff = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPendingStaff();
      setStaff(data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load staff requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  // Approve Staff
  const handleApprove = async (userId) => {
    try {
      setProcessingId(userId);
      setError("");
      setMessage("");

      const response = await approveStaff(userId);

      setMessage(response.message);
      await fetchStaff();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to approve staff."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Reject Staff
  const handleReject = async (userId) => {
    const confirmReject = window.confirm(
      "Are you sure you want to reject this staff request?"
    );

    if (!confirmReject) return;

    try {
      setProcessingId(userId);
      setError("");
      setMessage("");

      const response = await rejectStaff(userId);

      setMessage(response.message);
      await fetchStaff();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to reject staff."
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="staff-requests-page">
      <div className="staff-requests-header">
        <div>
          <h1>Staff Requests</h1>
          <p>Manage new staff registration requests.</p>
        </div>

        <button
          className="refresh-btn"
          onClick={fetchStaff}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="staff-request-summary">
        <div className="summary-icon">
          <Users size={25} />
        </div>

        <div>
          <span>Pending Requests</span>
          <h2>{staff.length}</h2>
        </div>
      </div>

      {message && (
        <div className="staff-success">{message}</div>
      )}

      {error && (
        <div className="staff-error">{error}</div>
      )}

      <div className="staff-table-container">
        <div className="staff-table-heading">
          <h2>Registration Requests</h2>
        </div>

        {loading ? (
          <div className="staff-loading">
            Loading staff requests...
          </div>
        ) : staff.length === 0 ? (
          <div className="staff-empty">
            <UserCheck size={40} />
            <h3>No Pending Requests</h3>
            <p>All staff registration requests have been processed.</p>
          </div>
        ) : (
          <div className="staff-table-scroll">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {staff.map((member) => (
                  <tr key={member.id}>
                    <td className="staff-name">
                      {member.name}
                    </td>

                    <td>{member.email}</td>

                    <td>
                      <span className="pending-badge">
                        Pending
                      </span>
                    </td>

                    <td>
                      <div className="staff-actions">
                        <button
                          className="approve-btn"
                          onClick={() => handleApprove(member.id)}
                          disabled={processingId !== null}
                        >
                          <UserCheck size={16} />
                          {processingId === member.id
                            ? "Processing..."
                            : "Approve"}
                        </button>

                        <button
                          className="reject-btn"
                          onClick={() => handleReject(member.id)}
                          disabled={processingId !== null}
                        >
                          <UserX size={16} />
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default StaffRequests;
