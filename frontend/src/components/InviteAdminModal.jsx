import { useState } from "react";

function InviteAdminModal({ invitation, loading, error, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!invitation && !loading && !error) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(invitation.invitationCode);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="us-modal-backdrop" role="presentation" onClick={(event) => {
      if (event.target === event.currentTarget && !loading) onClose();
    }}>
      <section className="us-modal is-compact us-invite-modal" role="dialog" aria-modal="true" aria-labelledby="invite-modal-title">
        <div className="us-modal-header">
          <div>
            <h2 id="invite-modal-title" className="us-modal-title">Invite an administrator</h2>
            <p className="us-modal-desc">This one-time invitation expires in 24 hours.</p>
          </div>
          <button className="us-modal-close" type="button" aria-label="Close dialog" disabled={loading} onClick={onClose}>
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        <div className="us-modal-body">
          {loading && <p className="us-invite-status" role="status"><span className="us-login-button-spinner" /> Generating a secure invitation…</p>}
          {error && <p className="us-login-error" role="alert"><i className="bi bi-exclamation-circle" />{error}</p>}
          {invitation && (
            <>
              <p className="us-invite-instructions">Share this code privately with the person you want to authorize. It can be used once to create an admin account.</p>
              <code className="us-invite-code">{invitation.invitationCode}</code>
              <button type="button" className="us-btn-secondary us-invite-copy" onClick={handleCopy}>
                <i className={`bi ${copied ? "bi-check2" : "bi-clipboard"}`} aria-hidden="true" />
                {copied ? "Copied" : "Copy invitation code"}
              </button>
            </>
          )}
        </div>

        <div className="us-modal-footer">
          <button className="us-btn-secondary" type="button" disabled={loading} onClick={onClose}>Close</button>
        </div>
      </section>
    </div>
  );
}

export default InviteAdminModal;
