import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/context";

function AuthLoading() {
  return (
    <main className="us-auth-loading" role="status" aria-live="polite">
      <span className="us-auth-spinner" aria-hidden="true" />
      <span>Checking your session…</span>
    </main>
  );
}

export function ProtectedRoute({ children }) {
  const { admin, status } = useAuth();
  const location = useLocation();

  if (status === "checking") return <AuthLoading />;
  if (!admin) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

export function GuestRoute({ children }) {
  const { admin, status } = useAuth();

  if (status === "checking") return <AuthLoading />;
  if (admin) return <Navigate to="/" replace />;
  return children;
}
