
import { useState } from "react";
import "./Verification.css";

export default function DonorVerification() {
  const [form, setForm] = useState({
    businessName: "",
    ownerName: "",
    phone: "",
    address: "",
    fssaiNumber: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Verification details submitted! Your application is pending review.");
  };

  return (
    <div className="verification-page">
      <div className="verification-card">
        <a href="/" className="back-home">← Back to Home</a>
        <h1>Food Donor Verification</h1>
        <p>Help us build a trusted food donation community.</p>

        <form onSubmit={handleSubmit}>
          <label>Business / Restaurant Name</label>
          <input name="businessName" value={form.businessName} onChange={handleChange} required />

          <label>Owner Name</label>
          <input name="ownerName" value={form.ownerName} onChange={handleChange} required />

          <label>Mobile Number</label>
          <input name="phone" type="tel" value={form.phone} onChange={handleChange} required />

          <label>Business Address</label>
          <textarea name="address" value={form.address} onChange={handleChange} required />

          <label>FSSAI Licence / Registration Number (if applicable)</label>
          <input name="fssaiNumber" value={form.fssaiNumber} onChange={handleChange} />

          <button type="submit">Submit for Verification</button>
        </form>

        <div className="verification-note">
          Your account will remain pending until an admin reviews your details.
        </div>
      </div>
    </div>
  );
}
