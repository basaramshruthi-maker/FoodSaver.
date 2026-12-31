
import { useState } from "react";
import { ArrowRight, Leaf } from "lucide-react";
import { Link } from "react-router-dom";
import "../App.css";

const API_URL = import.meta.env.VITE_API_URL;

export default function Signup() {
  const [role, setRole] = useState("donor");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    businessName: "",
    contactPerson: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    businessType: "",
    registrationNumber: "",
    registrationType: "",
    fssaiApplicable: false,
    licenseNumber: ""
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    setLoading(true);

    const requestBody = {
      name: form.contactPerson,
      email: form.email,
      password: form.password,
      phone: form.phone,
      role,
      address: form.city,

      ...(role === "donor" && {
        businessDetails: {
          businessName: form.businessName,
          businessType: form.businessType,
          businessAddress: form.city,
          contactPerson: form.contactPerson
        },

        fssaiDetails: {
          applicable: form.fssaiApplicable,
          licenseNumber: form.fssaiApplicable
            ? form.licenseNumber
            : ""
        }
      }),

      ...(role === "ngo" && {
        ngoDetails: {
          organizationName: form.businessName,
          registrationNumber: form.registrationNumber,
          registrationType: form.registrationType,
          registeredAddress: form.city,
          contactPerson: form.contactPerson,
          operatingAreas: [form.city]
        }
      })
    };

    try {
   
        const response = await fetch(
  `${API_URL}/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(requestBody)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setMessage(
        "Registration successful! Your account is pending admin verification."
      );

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

        <span className="section-label">JOIN THE MOVEMENT</span>

        <h1>Create your account.</h1>

        <p className="auth-description">
          Together, we can make surplus food matter.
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

        </div>

        <form onSubmit={handleSubmit}>

          <label>
            {role === "donor" ? "Business name" : "NGO name"}
          </label>

          <input
            type="text"
            name="businessName"
            placeholder="Enter name"
            value={form.businessName}
            onChange={handleChange}
            required
          />

          <label>Contact person</label>

          <input
            type="text"
            name="contactPerson"
            placeholder="Your full name"
            value={form.contactPerson}
            onChange={handleChange}
            required
          />


{role === "donor" && (
            <>
              <label>Business type</label>

              <input
                type="text"
                name="businessType"
                placeholder="Restaurant, Hotel, Bakery etc."
                value={form.businessType}
                onChange={handleChange}
                required
              />

              <label>FSSAI licence applicable?</label>

              <select
                name="fssaiApplicable"
                value={String(form.fssaiApplicable)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    fssaiApplicable: e.target.value === "true"
                  })
                }
              >
                <option value="false">No</option>
                <option value="true">Yes</option>
              </select>

              {form.fssaiApplicable && (
                <>
                  <label>FSSAI licence number</label>

                  <input
                    type="text"
                    name="licenseNumber"
                    placeholder="Enter licence number"
                    value={form.licenseNumber}
                    onChange={handleChange}
                    required
                  />
                </>
              )}
            </>
          )}

          {role === "ngo" && (
            <>
              <label>NGO registration number</label>

              <input
                type="text"
                name="registrationNumber"
                placeholder="Enter registration number"
                value={form.registrationNumber}
                onChange={handleChange}
                required
              />

              <label>Registration type</label>

              <input
                type="text"
                name="registrationType"
                placeholder="Trust, Society, Section 8 etc."
                value={form.registrationType}
                onChange={handleChange}
                required
              />
            </>
          )}

          <label>Email address</label>

          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Phone number</label>

          <input
            type="tel"
            name="phone"
            placeholder="Enter your phone number"
            value={form.phone}
            onChange={handleChange}
            required
          />

          <label>City / Address</label>

          <input
            type="text"
            name="city"
            placeholder="Enter your city"
            value={form.city}
            onChange={handleChange}
            required
          />

          <label>Password</label>

          <input
            type="password"
            name="password"
            placeholder="Create a password (minimum 8 characters)"
            value={form.password}
            onChange={handleChange}
            minLength={8}
            required
          />

          {message && (
            <p style={{ color: "green", marginTop: "12px" }}>
              {message}
            </p>
          )}

          <button
            className="auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create account"}
            <ArrowRight size={17} />
          </button>

        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>

      </div>
    </div>
  );
}