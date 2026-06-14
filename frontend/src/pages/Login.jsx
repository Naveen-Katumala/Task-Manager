import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";

import "../styles/auth.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      toast.warn("Email and password are required");
      return;
    }

    try {
      const data = await loginUser({ email, password });
      login(data.token);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (error) {
      console.log(error);
      const errorMsg = error.response?.data?.message || "Login Failed";
      toast.error(errorMsg);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-panel">
        <div className="auth-hero">
          <span className="eyebrow">Welcome back</span>
          <h1>Secure, simple task tracking.</h1>
          <p>
            Sign in to access your personalized task workspace, stay on top of
            priorities, and move faster with a calm, modern dashboard experience.
          </p>
          <ul>
            <li>Instant task creation</li>
            <li>Search, filter, and organize with ease</li>
            <li>Animated interactions and polished controls</li>
          </ul>
        </div>

        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="auth-header">
            <h2>Login</h2>
            <p>Enter your account details to continue.</p>
          </div>

          <div className="auth-field">
            <label>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="auth-field">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button className="primary-btn" type="submit">
            Sign In
          </button>

          <div className="auth-footer">
            <span>New here?</span>
            <Link to="/register">Create an account</Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
