import { useState } from "react";
import { ArrowRight, Leaf } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import "../App.css";
const API_URL = import.meta.env.VITE_API_URL;
export default function Login() {
const [role, setRole] = useState("donor");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [message, setMessage] = useState("");
const [loading, setLoading] = useState(false);
const navigate = useNavigate();
const handleLogin = async (e) => {
e.preventDefault();
setMessage("");
setLoading(true);
try {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  if (data.user.role !== role) {
    throw new Error(`Please select the correct account type.`);
  }

  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));


  setMessage("Login successful!");

  if (data.user.role === "admin") {
  navigate("/admin");
} else if (data.user.role === "donor") {
  navigate("/donor-dashboard");
} else if (data.user.role === "ngo") {
  navigate("/ngo-dashboard");
}
} catch (error) {
  setMessage(error.message);
} finally {
  setLoading(false);
}
};
return (
<div className="auth-page">
<Link to="/" className="brand auth-brand">
FoodSaver<span>.</span>
</Link>
<div className="auth-card">
    <div className="auth-icon">
      <Leaf size={25} />
    </div>

    <span className="section-label">WELCOME BACK</span>
    <h1>Good to see you again.</h1>

    <p className="auth-description">
      Log in to continue making a difference.
    </p>

    <div className="role-selector">
      <button
        className={role === "donor" ? "role-active" : ""}
        onClick={() => setRole("donor")}
        type="button"
      >
        Food Donor
      </button>

      <button
        className={role === "ngo" ? "role-active" : ""}
        onClick={() => setRole("ngo")}
        type="button"
      >
        NGO
      </button>

      <button
        className={role === "admin" ? "role-active" : ""}
        onClick={() => setRole("admin")}
        type="button"
      >
        Admin
      </button>
    </div>

    <form onSubmit={handleLogin}>
      <label>Email address</label>
      <input
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />

      <label>Password</label>
      <input
        type="password"
        placeholder="Enter your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />

      {message && <p className="auth-description">{message}</p>}

      <button
        className="auth-submit"
        type="submit"
        disabled={loading}
      >
        {loading ? "Logging in..." : "Log in"}
        {!loading && <ArrowRight size={17} />}
      </button>
    </form>

    <p className="auth-switch">
      Don't have an account? <Link to="/signup">Sign up</Link>
    </p>
  </div>
</div>
);
}