import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../services/api";

const strongPassword = (value) => value.length >= 12
  && value.length <= 128
  && /[a-z]/.test(value)
  && /[A-Z]/.test(value)
  && /\d/.test(value)
  && /[^A-Za-z0-9]/.test(value);

function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [invitationCode, setInvitationCode] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (name.trim().length < 2 || name.trim().length > 80) {
      setError("Enter your full name (2–80 characters).");
      return;
    }
    if (!strongPassword(password)) {
      setError("Use 12–128 characters with uppercase, lowercase, a number, and a symbol.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!invitationCode.trim()) {
      setError("An administrator invitation code is required to create an account.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await authApi.post("/register", {
        name,
        email,
        password,
        confirmPassword,
        invitationCode: invitationCode.trim(),
      });
      navigate("/login", { replace: true, state: { notice: response.data.message } });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Account creation failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="us-login-page">
      <section className="us-login-brand-panel" aria-label="UserSpace admin portal">
        <div className="us-login-brand" aria-label="UserSpace">
          <span className="us-brand-mark" aria-hidden="true"><i className="bi bi-people-fill" /></span>
          <span>UserSpace</span>
        </div>
        <div className="us-login-pitch">
          <span className="us-login-eyebrow"><i className="bi bi-shield-check" /> INVITED ADMIN ACCESS</span>
          <h1>A workspace<br />built for your team.</h1>
          <p>Create your account with the invitation code shared by a UserSpace administrator.</p>
          <div className="us-login-brand-art" aria-hidden="true">
            <div className="us-login-art-card us-login-art-card-back"><i className="bi bi-person-plus" /><span /><span /></div>
            <div className="us-login-art-card us-login-art-card-front"><i className="bi bi-shield-lock-fill" /><strong>Invite verified</strong><span>Admin-approved access</span></div>
            <span className="us-login-art-orbit us-login-art-orbit-one" />
            <span className="us-login-art-orbit us-login-art-orbit-two" />
          </div>
        </div>
        <p className="us-login-footer">Private workspace · Invitation required</p>
      </section>

      <section className="us-login-form-panel">
        <div className="us-login-form-wrap us-register-form-wrap">
          <div className="us-login-mobile-brand">
            <span className="us-brand-mark" aria-hidden="true"><i className="bi bi-people-fill" /></span>
            <strong>UserSpace</strong>
          </div>
          <span className="us-login-form-kicker">CREATE ACCOUNT</span>
          <h2>Join your workspace</h2>
          <p className="us-login-form-description">Create an administrator account using your invitation.</p>

          <form className="us-login-form us-register-form" onSubmit={handleSubmit}>
            <label htmlFor="register-name">Full name</label>
            <div className="us-login-input-wrap">
              <i className="bi bi-person" aria-hidden="true" />
              <input id="register-name" type="text" autoComplete="name" maxLength={80} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your full name" required />
            </div>

            <label htmlFor="register-email">Email address</label>
            <div className="us-login-input-wrap">
              <i className="bi bi-envelope" aria-hidden="true" />
              <input id="register-email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" required />
            </div>

            <label htmlFor="register-password">Password</label>
            <div className="us-login-input-wrap">
              <i className="bi bi-lock" aria-hidden="true" />
              <input id="register-password" type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create a strong password" required />
            </div>
            <p className="us-password-hint">12+ characters with uppercase, lowercase, a number, and a symbol.</p>

            <label htmlFor="register-confirm-password">Confirm password</label>
            <div className="us-login-input-wrap">
              <i className="bi bi-shield-lock" aria-hidden="true" />
              <input id="register-confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Enter your password again" required />
            </div>

            <label htmlFor="register-invitation">Administrator invitation code</label>
            <div className="us-login-input-wrap">
              <i className="bi bi-ticket-perforated" aria-hidden="true" />
              <input id="register-invitation" type="text" autoComplete="off" value={invitationCode} onChange={(event) => setInvitationCode(event.target.value)} placeholder="Paste the code from your admin" required />
            </div>

            {error && <p className="us-login-error" role="alert"><i className="bi bi-exclamation-circle" />{error}</p>}

            <button className="us-login-submit" type="submit" disabled={submitting}>
              {submitting ? <><span className="us-login-button-spinner" /> Creating account…</> : <>Create account <i className="bi bi-arrow-right" /></>}
            </button>
          </form>

          <p className="us-login-create-account">Already have an account? <Link to="/login">Sign in.</Link></p>
          <p className="us-login-security-note"><i className="bi bi-shield-lock" /> Account creation requires an admin-issued invitation</p>
        </div>
      </section>
    </main>
  );
}

export default Register;
