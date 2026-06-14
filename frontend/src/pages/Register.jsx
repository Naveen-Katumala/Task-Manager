import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import { toast } from "react-toastify";
import "../styles/auth.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.username.trim() || !formData.email.trim() || !formData.password.trim()) {
      toast.warn("All fields are required");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      await registerUser({
        name: formData.username,
        email: formData.email,
        password: formData.password,
      });

      toast.success("Registration Successful!");
      navigate("/");
    } catch (error) {
      console.log(error);
      const errorMsg = error.response?.data?.message || "Registration Failed";
      toast.error(errorMsg);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-panel">
        <div className="auth-hero">
          <span className="eyebrow">Join the flow</span>
          <h1>Create your new productivity hub.</h1>
          <p>
            Register quickly and start managing your tasks with a clean, focused
            workspace built for clarity and speed.
          </p>
          <ul>
            <li>Organize priorities effortlessly</li>
            <li>Track progress with clear status cards</li>
            <li>Stay productive in one elegant app</li>
          </ul>
        </div>

        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="auth-header">
            <h2>Create account</h2>
            <p>Fill in your details to get started.</p>
          </div>

          <div className="auth-field">
            <label>Username</label>
            <input
              type="text"
              name="username"
              placeholder="Your full name"
              value={formData.username}
              onChange={handleChange}
            />
          </div>

          <div className="auth-field">
            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Enter a password"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <div className="auth-field">
            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
          </div>

          <button className="primary-btn" type="submit">
            Register
          </button>

          <div className="auth-footer">
            <span>Already registered?</span>
            <Link to="/">Login instead</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;
