import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/context";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const notice = location.state?.notice;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login({ email, password });
      const destination = location.state?.from?.pathname || "/";
      navigate(destination.startsWith("/") ? destination : "/", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Sign in failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="us-login-page">
      <section className="us-login-brand-panel" aria-label="UserSpace admin portal">
        <div className="us-login-brand" aria-label="UserSpace admin portal">
          <span className="us-brand-mark" aria-hidden="true">
            <i className="bi bi-people-fill" />
          </span>
          <span>UserSpace</span>
        </div>
        <div className="us-login-pitch">
          <span className="us-login-eyebrow"><i className="bi bi-shield-check" /> ADMIN PORTAL</span>
          <h1>Your people,<br />beautifully organized.</h1>
          <p>Sign in to securely manage your user directory and dashboard.</p>
          <div className="us-login-brand-art" aria-hidden="true">
            <div className="us-login-art-card us-login-art-card-back"><i className="bi bi-people" /><span /><span /></div>
            <div className="us-login-art-card us-login-art-card-front"><i className="bi bi-person-check-fill" /><strong>Workspace ready</strong><span>Everything in one place</span></div>
            <span className="us-login-art-orbit us-login-art-orbit-one" />
            <span className="us-login-art-orbit us-login-art-orbit-two" />
          </div>
        </div>
        <p className="us-login-footer">Private workspace · Secure admin access</p>
      </section>

      <section className="us-login-form-panel">
        <div className="us-login-form-wrap">
          <div className="us-login-mobile-brand">
            <span className="us-brand-mark" aria-hidden="true"><i className="bi bi-people-fill" /></span>
            <strong>UserSpace</strong>
          </div>
          <span className="us-login-form-kicker">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="us-login-form-description">Enter your admin credentials to continue.</p>

          {notice && <p className="us-register-success" role="status"><i className="bi bi-check-circle-fill" />{notice}</p>}

          <form className="us-login-form" onSubmit={handleSubmit}>
            <label htmlFor="admin-email">Email address</label>
            <div className="us-login-input-wrap">
              <i className="bi bi-envelope" aria-hidden="true" />
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@company.com"
                required
                autoFocus
              />
            </div>

            <label htmlFor="admin-password">Password</label>
            <div className="us-login-input-wrap">
              <i className="bi bi-lock" aria-hidden="true" />
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>

            {error && <p className="us-login-error" role="alert"><i className="bi bi-exclamation-circle" />{error}</p>}

            <button className="us-login-submit" type="submit" disabled={submitting}>
              {submitting ? <><span className="us-login-button-spinner" /> Signing in…</> : <>Sign in <i className="bi bi-arrow-right" /></>}
            </button>
          </form>

          <p className="us-login-create-account">
            Don&apos;t have an account? <Link to="/register">Create one.</Link>
          </p>

          <p className="us-login-security-note"><i className="bi bi-shield-lock" /> Protected with secure, encrypted admin access</p>
        </div>
      </section>
    </main>
  );
}

export default Login;
