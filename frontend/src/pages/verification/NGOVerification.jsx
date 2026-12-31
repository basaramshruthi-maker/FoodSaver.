
import { useState } from "react";
import "./Verification.css";

export default function NGOVerification() {
  const [form, setForm] = useState({
    ngoName: "",
    registrationNumber: "",
    representativeName: "",
    phone: "",
    email: "",
    address: "",
    ngoDarpanId: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("NGO verification details submitted! Your application is pending review.");
  };

  return (
    <div className="verification-page">
      <div className="verification-card">
        <a href="/" className="back-home">← Back to Home</a>
        <h1>NGO Verification</h1>
        <p>Register your organisation to receive food donations.</p>

        <form onSubmit={handleSubmit}>
          <label>NGO / Organisation Name</label>
          <input name="ngoName" value={form.ngoName} onChange={handleChange} required />

          <label>NGO Registration Number</label>
          <input name="registrationNumber" value={form.registrationNumber} onChange={handleChange} required />

          <label>Authorised Representative Name</label>
          <input name="representativeName" value={form.representativeName} onChange={handleChange} required />

          <label>Mobile Number</label>
          <input name="phone" type="tel" value={form.phone} onChange={handleChange} required />

          <label>Email Address</label>
          <input name="email" type="email" value={form.email} onChange={handleChange} required />

          <label>Organisation Address</label>
          <textarea name="address" value={form.address} onChange={handleChange} required />

          <label>NGO Darpan ID (if applicable)</label>
          <input name="ngoDarpanId" value={form.ngoDarpanId} onChange={handleChange} />

          <button type="submit">Submit for Verification</button>
        </form>

        <div className="verification-note">
          Your NGO account will remain pending until an admin reviews your details.
        </div>
      </div>
    </div>
  );
}
