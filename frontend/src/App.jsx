
import {
  ArrowRight,
  Heart,
  Menu,
  Leaf,
  Users,
  Utensils,
  HandHeart,
  ShieldCheck,
} from "lucide-react";

import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import DonorVerification from "./pages/verification/DonorVerification";
import NGOVerification from "./pages/verification/NGOVerification";
import AdminDashboard from "./pages/admin/AdminDashboard";
import DonorDashboard from "./pages/donor/DonorDashboard";
import NGODashboard from "./pages/ngo/NGODashboard";
import "./App.css";


function Home() {
  return (
    <div className="website">

      {/* NAVIGATION */}
      <nav className="navbar">
        <a href="#home" className="brand">
          FoodSaver<span>.</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About us</a>
          <a href="#how-it-works">How it works</a>
          <a href="#impact">Our impact</a>
        </div>

        <div className="nav-buttons">
  <a href="/login" className="login-link">Log in</a>
  <a href="/signup" className="nav-cta">
    Get started <ArrowRight size={16} />
  </a>
</div>

        <button className="mobile-menu" aria-label="Open menu">
          <Menu />
        </button>
      </nav>

      {/* HERO SECTION */}
      <section className="hero" id="home">

        <div className="hero-content">
          <div className="eyebrow">
            <Leaf size={16} />
            FOOD WITH A PURPOSE
          </div>

          <h1>
            Good food should
            <span> never go to waste.</span>
          </h1>

          <p>
            Every day, perfectly good food goes unused.
            We connect food donors with NGOs to make sure
            surplus meals reach the communities that need them.
          </p>

          <div className="hero-actions">
            <a href="#get-started" className="primary-btn">
              Make a difference <ArrowRight size={18} />
            </a>

            <a href="#how-it-works" className="secondary-btn">
              Discover how
            </a>
          </div>

          <div className="trust-note">
            <ShieldCheck size={17} />
            Building a community where food matters.
          </div>
        </div>

        <div className="hero-visual">
          <img
  src="https://images.unsplash.com/photo-1593113598332-cd288d649433?w=1000"
  alt="Community food donation and volunteering"
/>

          <div className="floating-note">
            <div className="floating-icon">
              <Heart size={21} />
            </div>
            <div>
              <strong>Share more. Waste less.</strong>
              <span>Every contribution counts.</span>
            </div>
          </div>
        </div>

      </section>

      {/* MISSION */}
      <section className="mission" id="about">
        <div className="mission-heading">
          <span className="section-label">WHY FOOD SAVER?</span>
          <h2>
            A small change can
            <span> make a big difference.</span>
          </h2>
        </div>

        <div className="mission-content">
          <p>
            Restaurants, hotels and event organizers often
            have surplus edible food, while nearby communities
            face food insecurity.
          </p>

          <p>
            FoodSaver bridges this gap by making food donation,
            NGO matching and pickup coordination easier.
            Because good food deserves a second chance.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section" id="how-it-works">
        <div className="section-heading">
          <span className="section-label">A SIMPLE PROCESS</span>
          <h2>How FoodSaver works</h2>
          <p>
            Three steps. One shared purpose.
          </p>
        </div>

        <div className="steps">

          <article className="step-card">
            <span className="step-number">01</span>
            <div className="step-icon">
              <Utensils size={27} />
            </div>
            <h3>Donate surplus food</h3>
            <p>
              Food donors list available surplus food with
              quantity, preparation time and storage details.
            </p>
          </article>

          <article className="step-card">
            <span className="step-number">02</span>
            <div className="step-icon">
              <Users size={27} />
            </div>
            <h3>Connect with NGOs</h3>
            <p>
              Nearby eligible NGOs discover available
              donations that match their needs and capacity.
            </p>
          </article>

          <article className="step-card">
            <span className="step-number">03</span>
            <div className="step-icon">
              <HandHeart size={27} />
            </div>
            <h3>Inspect and redistribute</h3>
            <p>
              NGOs physically inspect the food before
              collecting suitable donations for distribution.
            </p>
          </article>

        </div>
      </section>

      {/* GET STARTED */}
      <section className="get-started" id="get-started">
        <div>
          <span className="section-label">BE PART OF THE CHANGE</span>
          <h2>There's room for everyone at the table.</h2>
          <p>
            Whether you have food to share or people to feed,
            you can be part of the solution.
          </p>
        </div>

        <div className="start-actions">
          <a href="/signup" className="light-btn">
            I'm a food donor <ArrowRight size={17} />
          </a>

        <a href="/signup" className="outline-btn">
            I'm an NGO <ArrowRight size={17} />
          </a>
        </div>
      </section>

      {/* IMPACT */}
      <section className="impact" id="impact">
        <span className="section-label">OUR PURPOSE</span>
        <h2>More than food. It's about people.</h2>

        <div className="impact-grid">
          <div>
            <Leaf size={25} />
            <h3>Reduce waste</h3>
            <p>Give surplus edible food a meaningful purpose.</p>
          </div>

          <div>
            <Users size={25} />
            <h3>Build connections</h3>
            <p>Bring food donors and NGOs closer together.</p>
          </div>

          <div>
            <Heart size={25} />
            <h3>Support communities</h3>
            <p>Help more people access available food.</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-top">
          <a href="#home" className="brand footer-brand">
            FoodSaver<span>.</span>
          </a>

          <p>Save Food. Connect Communities. Feed Lives.</p>
        </div>

        <div className="footer-bottom">
          <span>© 2026 FoodSaver. All rights reserved.</span>
          <span>Made for a better tomorrow.</span>
        </div>
      </footer>

    </div>
  );
}


export default function App() {
  return (
    <Routes>
  <Route path="/" element={<Home />} />
  <Route path="/login" element={<Login />} />
  <Route path="/signup" element={<Signup />} />
  <Route path="/donor-verification" element={<DonorVerification />} />
  <Route path="/ngo-verification" element={<NGOVerification />} />
  <Route path="/admin" element={<AdminDashboard />} />
  <Route path="/donor-dashboard" element={<DonorDashboard />} />
  <Route path="/ngo-dashboard" element={<NGODashboard />} />
</Routes>
  );
}

