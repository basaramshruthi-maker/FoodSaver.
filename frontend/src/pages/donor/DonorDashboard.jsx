
import { useState, useEffect } from "react";
import {
  Leaf,
  LayoutDashboard,
  PlusCircle,
  Package,
  Clock,
  CheckCircle,
  LogOut,
  Heart,
  User,
  ShieldCheck
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../../App.css";

import { NgoMatches, ImpactStats } from "../../Extras";

const API_URL = import.meta.env.VITE_API_URL;

const getLocalDateTime = (date) => {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

const initialForm = {
  foodName: "",
  foodType: "Vegetarian",
  quantity: "",
  quantityUnit: "meals",
  preparationTime: getLocalDateTime(new Date(Date.now() - 60 * 60 * 1000)),
  expiryTime: getLocalDateTime(new Date(Date.now() + 8 * 60 * 60 * 1000)),
  storageConditions: "",
  pickupAddress: "",
  location: ""
};

export default function DonorDashboard() {
  const [activeTab, setActiveTab] = useState("Overview");

  const [donationData, setDonationData] = useState({
    totalDonations: 0,
    mealsShared: 0,
    completedDonations: 0,
    donations: []
  });

  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pickupLoading, setPickupLoading] = useState(true);
  const [error, setError] = useState("");
  const [pickupError, setPickupError] = useState("");

  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState("");

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchDonations = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `${API_URL}/donations/my-donations`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load donations");
      }

      setDonationData(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchPickups = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `${API_URL}/pickups/donor-pickups`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load pickup updates");
      }

      setPickups(data.pickups || []);
      setPickupError("");
    } catch (err) {
      setPickupError(err.message);
    } finally {
      setPickupLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
    fetchPickups();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN");
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleDonationSubmit = async (e) => {
    e.preventDefault();

    setFormMessage("");
    setFormError("");

    const preparationDate = new Date(formData.preparationTime);
    const expiryDate = new Date(formData.expiryTime);

    if (preparationDate > new Date()) {
      setFormError("Preparation time cannot be in the future.");
      return;
    }

    if (expiryDate <= new Date()) {
      setFormError("Expiry time must be in the future.");
      return;
    }

    if (expiryDate <= preparationDate) {
      setFormError("Expiry time must be after preparation time.");
      return;
    }

    const token = localStorage.getItem("token");

    const donationPayload = {
      ...formData,
      // the Location box is free text; the database expects coordinates
      location: undefined,
      pickupAddress: [formData.pickupAddress, formData.location].filter(Boolean).join(", "),
      quantity: Number(formData.quantity),
      preparationTime: preparationDate.toISOString(),
      expiryTime: expiryDate.toISOString()
    };

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/donations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(donationPayload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create donation");
      }

      setFormMessage("Food donation added successfully! Thank you for sharing. 💚");
      setFormData({
        ...initialForm,
        preparationTime: getLocalDateTime(
          new Date(Date.now() - 60 * 60 * 1000)
        ),
        expiryTime: getLocalDateTime(
          new Date(Date.now() + 8 * 60 * 60 * 1000)
        )
      });

      await fetchDonations();
      setActiveTab("My Donations");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const donationList = donationData.donations || [];

  const renderDonations = (donations) => {
    if (loading) return <p>Loading donations...</p>;

    if (error) return <p>{error}</p>;

    if (donations.length === 0) {
      return (
        <div className="donor-empty">
          <Package size={35} />
          <h3>No donations found</h3>
          <p>Your food donations will appear here.</p>
        </div>
      );
    }

    return (
      <div className="donor-donations-list">
        {donations.map((donation) => (
          <div className="donor-stat" key={donation._id}>
            <h3>{donation.foodName}</h3>
            <p>
              Quantity: {donation.quantity} {donation.quantityUnit}
            </p>
            <p>Food Type: {donation.foodType}</p>
            {donation.status === "available" && <NgoMatches donationId={donation._id} />}
            <p>Pickup Address: {donation.pickupAddress}</p>
            <p>Status: {donation.status}</p>
            <p>Added: {formatDate(donation.createdAt)}</p>
          </div>
        ))}
      </div>
    );
  };

  const renderPickupUpdates = () => {
    if (pickupLoading) {
      return <p>Loading pickup updates...</p>;
    }

    if (pickupError) {
      return <p>{pickupError}</p>;
    }

    if (pickups.length === 0) {
      return (
        <div className="donor-empty">
          <Clock size={35} />
          <h3>No pickup requests yet</h3>
          <p>When an NGO accepts your donation, updates will appear here.</p>
        </div>
      );
    }

    return (
      <div className="donor-donations-list">
        {pickups.map((pickup) => {
          const donation = pickup.donation || {};
          const ngo = pickup.ngo || {};

          return (
            <div className="donor-stat" key={pickup._id}>
              <h3>{donation.foodName || "Food Donation"}</h3>

              <p>
                Quantity: {donation.quantity} {donation.quantityUnit}
              </p>

              <p>NGO: {ngo.name || "Registered NGO"}</p>

              <p>
                Pickup Status:{" "}
                {pickup.status?.replaceAll("_", " ")}
              </p>

              {pickup.status === "accepted" && (
                <p>
                  The NGO has accepted your donation. Please wait for
                  them to initiate the pickup.
                </p>
              )}

              {pickup.status === "pickup_initiated" && pickup.otp && (
                <div>
                  <ShieldCheck size={24} />
                  <h3>Your Pickup OTP</h3>
                  <h2>{pickup.otp}</h2>
                  <p>
                    Share this OTP with the NGO only after physically
                    handing over the food.
                  </p>
                </div>
              )}

              {pickup.status === "pickup_initiated" && !pickup.otp && (
                <p>
                  Pickup initiated. Please refresh the dashboard to
                  check your OTP.
                </p>
              )}

              {pickup.status === "collected" && (
                <p>
                  <CheckCircle size={18} />
                  Food handover successfully verified. Thank you!
                </p>
              )}

              {pickup.status === "released" && (
                <p>
                  This pickup request has expired or been released.
                </p>
              )}

              {pickup.status === "cancelled" && (
                <p>This pickup request was cancelled.</p>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const renderAddDonation = () => (
    <div className="donor-stat" style={{ maxWidth: "750px" }}>
      <h2>Add Food Donation</h2>
      <p>Enter the details of the surplus food you want to share.</p>

      <form onSubmit={handleDonationSubmit}>
        <div style={{ marginBottom: "18px" }}>
          <label>Food Name *</label>
          <input
            type="text"
            name="foodName"
            value={formData.foodName}
            onChange={handleFormChange}
            placeholder="Example: Vegetable Biryani"
            required
            style={formInputStyle}
          />
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label>Food Type *</label>
          <select
            name="foodType"
            value={formData.foodType}
            onChange={handleFormChange}
            required
            style={formInputStyle}
          >
            <option value="Vegetarian">Vegetarian</option>
            <option value="Non-Vegetarian">Non-Vegetarian</option>
            <option value="Vegan">Vegan</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div style={{ display: "flex", gap: "15px", marginBottom: "18px" }}>
          <div style={{ flex: 1 }}>
            <label>Quantity *</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleFormChange}
              placeholder="Example: 40"
              min="1"
              required
              style={formInputStyle}
            />
          </div>

          <div style={{ flex: 1 }}>
            <label>Quantity Unit *</label>
            <select
              name="quantityUnit"
              value={formData.quantityUnit}
              onChange={handleFormChange}
              style={formInputStyle}
            >
              <option value="meals">Meals</option>
              <option value="plates">Plates</option>
              <option value="kg">Kg</option>
              <option value="pieces">Pieces</option>
              <option value="packets">Packets</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label>Preparation Time *</label>
          <input
            type="datetime-local"
            name="preparationTime"
            value={formData.preparationTime}
            onChange={handleFormChange}
            required
            style={formInputStyle}
          />
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label>Expiry Time *</label>
          <input
            type="datetime-local"
            name="expiryTime"
            value={formData.expiryTime}
            onChange={handleFormChange}
            required
            style={formInputStyle}
          />
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label>Storage Conditions *</label>
          <textarea
            name="storageConditions"
            value={formData.storageConditions}
            onChange={handleFormChange}
            placeholder="Example: Stored in sealed containers under refrigeration."
            required
            rows="3"
            style={formInputStyle}
          />
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label>Pickup Address *</label>
          <textarea
            name="pickupAddress"
            value={formData.pickupAddress}
            onChange={handleFormChange}
            placeholder="Enter the complete pickup address"
            required
            rows="3"
            style={formInputStyle}
          />
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label>Location (Optional)</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleFormChange}
            placeholder="Example: Kukatpally, Hyderabad"
            style={formInputStyle}
          />
        </div>

        {formError && (
          <p style={{ color: "red", marginBottom: "15px" }}>
            {formError}
          </p>
        )}

        {formMessage && (
          <p style={{ color: "green", marginBottom: "15px" }}>
            {formMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: "12px 24px",
            border: "none",
            borderRadius: "8px",
            cursor: submitting ? "not-allowed" : "pointer",
            opacity: submitting ? 0.7 : 1
          }}
        >
          {submitting ? "Submitting..." : "Submit Food Donation"}
          <PlusCircle size={18} />
        </button>
      </form>
    </div>
  );

  return (
    <div className="donor-dashboard">
      <aside className="donor-sidebar">
        <h2 className="donor-logo">
          <Leaf size={24} /> FoodSaver<span>.</span>
        </h2>

        <p className="donor-menu-label">MENU</p>

        <button onClick={() => setActiveTab("Overview")}>
          <LayoutDashboard size={19} /> Overview
        </button>

        <button onClick={() => setActiveTab("My Donations")}>
          <Package size={19} /> My Donations
        </button>

        <button onClick={() => {
          setFormError("");
          setFormMessage("");
          setActiveTab("Add Donation");
        }}>
          <PlusCircle size={19} /> Add Food
        </button>

        <button onClick={() => setActiveTab("Pickup Updates")}>
          <ShieldCheck size={19} /> Pickup Updates
        </button>

        <button onClick={() => setActiveTab("Donation History")}>
          <Clock size={19} /> History
        </button>

        <button onClick={handleLogout} className="donor-logout">
          <LogOut size={19} /> Logout
        </button>
      </aside>

      <main className="donor-main">
        <header className="donor-header">
          <div>
            <p>DONOR DASHBOARD</p>
            <h1>Hello, {user.name || "Food Donor"} 👋</h1>
            <span>Thank you for helping reduce food waste.</span>
          </div>

          <div className="donor-profile">
            <User size={20} />
          </div>
        </header>

        {activeTab === "Overview" && (
          <>
            <h2>Your Impact</h2>

            <div className="donor-stats">
              <div className="donor-stat">
                <Package />
                <h3>{loading ? "..." : donationData.totalDonations}</h3>
                <p>Total Donations</p>
              </div>

              <div className="donor-stat">
                <Heart />
                <h3>{loading ? "..." : donationData.mealsShared}</h3>
                <p>Meals Shared</p>
              </div>

              <div className="donor-stat">
                <CheckCircle />
                <h3>{loading ? "..." : donationData.completedDonations}</h3>
                <p>Completed Donations</p>
              </div>
            </div>

            <div className="donor-welcome">
              <div>
                <span>MAKE A DIFFERENCE TODAY</span>
                <h2>Have surplus food?</h2>
                <p>
                  Share your extra food with nearby NGOs and help feed
                  people in need.
                </p>
                <button onClick={() => setActiveTab("Add Donation")}>
                  Add Food Donation <PlusCircle size={18} />
                </button>
              </div>

              <Heart size={65} />
            </div>

            <h2>Recent Donations</h2>
            {renderDonations(donationList.slice(0, 3))}

            <h2>Pickup Updates</h2>
            {renderPickupUpdates()}
          </>
        )}

        {activeTab === "My Donations" && (
          <>
            <h2>My Donations</h2>
            {renderDonations(
              donationList.filter(
                donation =>
                  donation.status === "available" ||
                  donation.status === "reserved"
              )
            )}
          </>
        )}

        {activeTab === "Add Donation" && renderAddDonation()}

        {activeTab === "Pickup Updates" && (
          <>
            <h2>Pickup Updates</h2>
            <p>Track NGO acceptance and food handover verification.</p>
            {renderPickupUpdates()}
          </>
        )}

        {activeTab === "Donation History" && (
          <>
            <h2>Donation History</h2>
            {renderDonations(
              donationList.filter(
                donation =>
                  donation.status === "collected" ||
                  donation.status === "expired" ||
                  donation.status === "cancelled"
              )
            )}
          </>
        )}
      </main>
    </div>
  );
}

const formInputStyle = {
  display: "block",
  width: "100%",
  padding: "12px",
  marginTop: "7px",
  border: "1px solid #ddd",
  borderRadius: "8px",
  fontSize: "14px",
  boxSizing: "border-box",
  fontFamily: "inherit"
};
