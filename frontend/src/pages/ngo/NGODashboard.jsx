
import { useState, useEffect } from "react";
import {
  Leaf,
  LayoutDashboard,
  Search,
  Package,
  Clock,
  CheckCircle,
  LogOut,
  Heart,
  User,
  MapPin,
  Utensils,
  AlertCircle,
  ShieldCheck
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../../App.css";
import { api, ImpactStats, ReportFood } from "../../Extras";

const API_URL = import.meta.env.VITE_API_URL;

export default function NGODashboard() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [donations, setDonations] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acceptingId, setAcceptingId] = useState(null);
  const [initiatingId, setInitiatingId] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);
  const [otpInputs, setOtpInputs] = useState({});
  const [message, setMessage] = useState("");

  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  useEffect(() => {
    api("/matching/for-me").then((d) => setMatches(d.matches)).catch(() => setMatches([]));
  }, [donations]);
  const rank = (id) => {
    const i = matches.findIndex((m) => m.donationId === id);
    return i < 0 ? matches.length : i;
  };
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // FETCH AVAILABLE DONATIONS
  const fetchDonations = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/donations/available`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load donations");
      }

      setDonations(data.donations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // FETCH NGO'S ACCEPTED DONATIONS
  const fetchPickups = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/pickups/my-pickups`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load accepted donations");
      }

      setPickups(data.pickups || []);
    } catch (err) {
      setError(err.message);
    }
  };

  // LOAD DATA WHEN DASHBOARD OPENS
  useEffect(() => {
    fetchDonations();
    fetchPickups();
  }, []);

  // ACCEPT DONATION
  const handleAccept = async (donationId) => {
    try {
      setAcceptingId(donationId);
      setMessage("");
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/pickups/${donationId}/accept`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not accept donation");
      }

      setMessage("Donation accepted successfully!");

      await fetchDonations();
      await fetchPickups();

    } catch (err) {
      setError(err.message);
    } finally {
      setAcceptingId(null);
    }
  };

  // INITIATE PICKUP
  const handleInitiatePickup = async (pickupId) => {
    try {
      setInitiatingId(pickupId);
      setMessage("");
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/pickups/${pickupId}/initiate`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not initiate pickup");
      }

      setMessage(
        "Pickup initiated! Ask the donor for the OTP after receiving the food."
      );

      await fetchPickups();

    } catch (err) {
      setError(err.message);
    } finally {
      setInitiatingId(null);
    }
  };

  // VERIFY PICKUP OTP
  const handleVerifyOTP = async (pickupId) => {
    try {
      setVerifyingId(pickupId);
      setMessage("");
      setError("");

      const otp = otpInputs[pickupId];

      if (!otp || otp.length !== 6) {
        throw new Error("Please enter the 6-digit OTP.");
      }

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/pickups/${pickupId}/verify`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ otp })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed");
      }

      setMessage(
        "Food handover verified successfully! Donation collected."
      );

      setOtpInputs((previous) => ({
        ...previous,
        [pickupId]: ""
      }));

      await fetchPickups();
      await fetchDonations();

    } catch (err) {
      setError(err.message);
    } finally {
      setVerifyingId(null);
    }
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const availableCount = donations.length;

  // DISPLAY AVAILABLE FOOD CARDS
  const renderFoodCards = () => {
    if (loading) return <p>Loading available food...</p>;

    if (error) {
      return (
        <div className="ngo-empty">
          <AlertCircle size={35} />
          <p>{error}</p>
          <button onClick={fetchDonations}>Try Again</button>
        </div>
      );
    }

    if (donations.length === 0) {
      return (
        <div className="ngo-empty">
          <Package size={35} />
          <h3>No food currently available</h3>
          <p>New food donations will appear here.</p>
          <button onClick={fetchDonations}>Refresh</button>
        </div>
      );
    }

    return (
      <div className="ngo-food-grid">
        {[...donations].sort((a, b) => rank(a._id) - rank(b._id)).map((donation) => (
          <div className="ngo-stat" key={donation._id}>
            <Utensils size={25} />

            <h3>{donation.foodName}</h3>

            {matches[rank(donation._id)] ? (
              <p><strong>Match #{rank(donation._id) + 1}</strong>: {matches[rank(donation._id)].reason}</p>
            ) : (
              <p>Not a recommended match</p>
            )}

            <p>
              Quantity: {donation.quantity} {donation.quantityUnit}
            </p>

            <p>Food Type: {donation.foodType}</p>

            <p>
              <MapPin size={15} /> {donation.pickupAddress}
            </p>

            <p>
              Donor: {donation.donor?.name || "Food Donor"}
            </p>

            <p>
              Phone: {donation.donor?.phone || "Not available"}
            </p>

            <p>Storage: {donation.storageConditions}</p>

            <p>
              Expires: {new Date(donation.expiryTime).toLocaleString("en-IN")}
            </p>

            <button
              onClick={() => handleAccept(donation._id)}
              disabled={acceptingId !== null}
            >
              {acceptingId === donation._id
                ? "Accepting..."
                : "Accept Donation"}
            </button>
          </div>
        ))}
      </div>
    );
  };

  // DISPLAY ACCEPTED DONATIONS AND PICKUP ACTIONS
  const renderMyRequests = () => {
    const activePickups = pickups.filter(
      (pickup) =>
        pickup.status !== "collected" &&
        pickup.status !== "cancelled" &&
        pickup.status !== "released"
    );

    if (activePickups.length === 0) {
      return (
        <div className="ngo-empty">
          <Package size={35} />
          <h3>No active pickup requests</h3>
          <p>Accept a donation to see it here.</p>
        </div>
      );
    }

    return (
      <div className="ngo-food-grid">
        {activePickups.map((pickup) => (
          <div className="ngo-stat" key={pickup._id}>
            <Package size={25} />

            <h3>
              {pickup.donation?.foodName || "Food Donation"}
            </h3>

            <p>
              Quantity: {pickup.donation?.quantity}{" "}
              {pickup.donation?.quantityUnit}
            </p>

            <p>
              Pickup Location: {pickup.donation?.pickupAddress}
            </p>

            <p>
              Status: <strong>{pickup.status?.replaceAll("_", " ")}</strong>
            </p>

            {pickup.status === "accepted" && (
              <>
                <p>
                  Start the pickup process when you are ready to collect
                  the food.
                </p>

                <button
                  onClick={() => handleInitiatePickup(pickup._id)}
                  disabled={initiatingId !== null}
                >
                  {initiatingId === pickup._id
                    ? "Initiating..."
                    : "Initiate Pickup"}
                </button>
              </>
            )}

            {pickup.status === "pickup_initiated" && (
              <div>
                <ShieldCheck size={25} />

                <p>
                  <strong>Pickup initiated</strong>
                </p>

                <p>
                  Collect and physically inspect the food. After receiving
                  the food, ask the donor for their 6-digit OTP.
                </p>

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength="6"
                  placeholder="Enter 6-digit OTP"
                  value={otpInputs[pickup._id] || ""}
                  onChange={(e) =>
                    setOtpInputs((previous) => ({
                      ...previous,
                      [pickup._id]: e.target.value.replace(/\D/g, "")
                    }))
                  }
                />

                <button
                  onClick={() => handleVerifyOTP(pickup._id)}
                  disabled={verifyingId === pickup._id}
                >
                  {verifyingId === pickup._id
                    ? "Verifying..."
                    : "Verify OTP"}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  // DISPLAY COMPLETED PICKUPS
  const renderPickupHistory = () => {
    const completedPickups = pickups.filter(
      (pickup) => pickup.status === "collected"
    );

    if (completedPickups.length === 0) {
      return (
        <div className="ngo-empty">
          <Clock size={35} />
          <h2>No completed pickups yet</h2>
          <p>Successfully collected donations will appear here.</p>
        </div>
      );
    }

    return (
      <div className="ngo-food-grid">
        {completedPickups.map((pickup) => (
          <div className="ngo-stat" key={pickup._id}>
            <CheckCircle size={25} />

            <h3>{pickup.donation?.foodName || "Food Donation"}</h3>

            <p>
              Quantity: {pickup.donation?.quantity}{" "}
              {pickup.donation?.quantityUnit}
            </p>

            <p>
              Pickup Location: {pickup.donation?.pickupAddress}
            </p>

            <p>Status: Collected</p>
            <ReportFood donationId={pickup.donation?._id} />

            <p>
              Completed:{" "}
              {new Date(pickup.updatedAt).toLocaleString("en-IN")}
            </p>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="ngo-dashboard">
      <aside className="ngo-sidebar">
        <h2 className="ngo-logo">
          <Leaf size={24} /> FoodSaver<span>.</span>
        </h2>

        <p className="ngo-menu-label">MENU</p>

        <button onClick={() => setActiveTab("Overview")}>
          <LayoutDashboard size={19} /> Overview
        </button>

        <button onClick={() => setActiveTab("Available Food")}>
          <Search size={19} /> Available Food
        </button>

        <button onClick={() => setActiveTab("My Requests")}>
          <Package size={19} /> My Requests
        </button>

        <button onClick={() => setActiveTab("Pickup History")}>
          <Clock size={19} /> Pickup History
        </button>

        <button onClick={handleLogout} className="ngo-logout">
          <LogOut size={19} /> Logout
        </button>
      </aside>

      <main className="ngo-main">
        <header className="ngo-header">
          <div>
            <p>NGO DASHBOARD</p>
            <h1>Welcome, {user.name || "NGO Partner"} 👋</h1>
            <span>Find food. Support communities. Make an impact.</span>
          </div>

          <div className="ngo-profile">
            <User size={20} />
          </div>
        </header>

        {message && <p>{message}</p>}
        {error && <p style={{ color: "red" }}>{error}</p>}

        {activeTab === "Overview" && (
          <>
            <h2>Available Food</h2>

            <div className="ngo-stats">
              <div className="ngo-stat">
                <Package />
                <h3>{loading ? "..." : availableCount}</h3>
                <p>Available Donations</p>
              </div>

              <div className="ngo-stat">
                <Heart />
                <h3>
                  {pickups
                    .filter((pickup) => pickup.status === "collected")
                    .reduce(
                      (total, pickup) =>
                        total +
                        (pickup.donation?.quantityUnit === "meals"
                          ? pickup.donation?.quantity || 0
                          : 0),
                      0
                    )}
                </h3>
                <p>Meals Received</p>
              </div>

              <div className="ngo-stat">
                <CheckCircle />
                <h3>
                  {pickups.filter(
                    (pickup) => pickup.status === "collected"
                  ).length}
                </h3>
                <p>Completed Pickups</p>
              </div>
            </div>

            <div className="ngo-welcome">
              <div>
                <span>FOOD IS WAITING TO BE SHARED</span>
                <h2>Find food near your community.</h2>
                <p>
                  Explore available food donations from nearby
                  donors and help distribute them to people in need.
                </p>

                <button onClick={() => setActiveTab("Available Food")}>
                  Browse Food <Search size={18} />
                </button>
              </div>

              <Heart size={65} />
            </div>

            <ImpactStats />

            <h2>Available Donations</h2>
            {renderFoodCards()}
          </>
        )}

        {activeTab === "Available Food" && (
          <>
            <h2>Available Food Donations</h2>
            {renderFoodCards()}
          </>
        )}

        {activeTab === "My Requests" && (
          <>
            <h2>My Accepted Donations</h2>
            {renderMyRequests()}
          </>
        )}

        {activeTab === "Pickup History" && (
          <>
            <h2>Completed Pickups</h2>
            {renderPickupHistory()}
          </>
        )}
      </main>
    </div>
  );
}
