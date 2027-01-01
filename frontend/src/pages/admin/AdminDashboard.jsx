
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./AdminDashboard.css";
import { AdminPanels } from "../../Extras";

const API_URL = import.meta.env.VITE_API_URL;

export default function AdminDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [processing, setProcessing] = useState("");

  const token = localStorage.getItem("token");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/admin/verification/pending`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load applications");
      }

      setApplications(
        data.applications || data.users || data.data || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setError("Please log in as admin first.");
      setLoading(false);
      return;
    }

    fetchApplications();
  }, []);

  const updateStatus = async (userId, status) => {
    let reason = "";

    if (status === "reject") {
      reason = window.prompt("Enter the rejection reason:");

      if (!reason || !reason.trim()) {
        alert("Rejection reason is required.");
        return;
      }
    }

    try {
      setProcessing(userId);
      setMessage("");
      setError("");

      const response = await fetch(
        `${API_URL}/admin/verification/${userId}/${status}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          ...(status === "reject"
            ? { body: JSON.stringify({ reason: reason.trim() }) }
            : {}),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update application");
      }

      setMessage(
        status === "approve"
          ? "Application approved successfully!"
          : "Application rejected successfully!"
      );

      await fetchApplications();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing("");
    }
  };

  const donors = applications.filter((app) => app.role === "donor");
  const ngos = applications.filter((app) => app.role === "ngo");

  if (loading) {
    return <div className="admin-page">Loading applications...</div>;
  }

  return (
    <div className="admin-page">
      <Link to="/" className="back-home">
        ← Back to Home
      </Link>

      <div className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage FoodSaver verification applications.</p>
        </div>

        <span className="admin-badge">Administrator</span>
      </div>

      {message && <p>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div className="admin-stats">
        <div className="admin-stat">
          <h2>{applications.length}</h2>
          <p>Pending Applications</p>
        </div>

        <div className="admin-stat">
          <h2>{donors.length}</h2>
          <p>Food Donors</p>
        </div>

        <div className="admin-stat">
          <h2>{ngos.length}</h2>
          <p>NGOs</p>
        </div>
      </div>

      <div className="admin-applications">
        <h2>Verification Applications</h2>

        {applications.length === 0 ? (
          <p>No pending applications available.</p>
        ) : (
          applications.map((app) => (
            <div className="application-card" key={app._id}>
              <div>
                <h3>
                  {app.businessDetails?.businessName ||
                    app.ngoDetails?.organizationName ||
                    app.name}
                </h3>

                <p>
                  {app.role === "donor" ? "Food Donor" : "NGO"}
                </p>

                <p>Email: {app.email}</p>
                <p>Phone: {app.phone}</p>
                <p>Address: {app.address || "Not provided"}</p>

                {app.role === "donor" && (
                  <>
                    <p>
                      Business Type:{" "}
                      {app.businessDetails?.businessType || "Not provided"}
                    </p>

                    <p>
                      FSSAI Applicable:{" "}
                      {app.fssaiDetails?.applicable ? "Yes" : "No"}
                    </p>

                    {app.fssaiDetails?.applicable && (
                      <p>
                        FSSAI Number:{" "}
                        {app.fssaiDetails?.licenseNumber || "Not provided"}
                      </p>
                    )}
                  </>
                )}

                {app.role === "ngo" && (
                  <>
                    <p>
                      Registration Number:{" "}
                      {app.ngoDetails?.registrationNumber || "Not provided"}
                    </p>

                    <p>
                      Registration Type:{" "}
                      {app.ngoDetails?.registrationType || "Not provided"}
                    </p>
                  </>
                )}

                <span className="status-pending">Pending</span>
              </div>

              <div className="application-actions">
                <button
                  disabled={processing === app._id}
                  onClick={() => updateStatus(app._id, "approve")}
                >
                  {processing === app._id ? "Processing..." : "Approve"}
                </button>

                <button
                  disabled={processing === app._id}
                  onClick={() => updateStatus(app._id, "reject")}
                >
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <button onClick={fetchApplications}>
        Refresh Applications
      </button>

      <div className="admin-extras"><AdminPanels /></div>
    </div>
  );
}
