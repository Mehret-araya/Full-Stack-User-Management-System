/**
 * @fileoverview Main UserSpace workspace page (`Home`).
 * Coordinates live user data from the backend API, search filtering,
 * statistics calculation, Add/Edit modal, Delete confirmation modal,
 * and Dashboard vs. Users navigation views.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import api, { authApi } from "../services/api";
import Header from "../components/Header";
import DashboardHero from "../components/DashboardHero";
import DashboardAnalytics from "../components/DashboardAnalytics";
import UserTable from "../components/UserTable";
import UserModal from "../components/UserModal";
import DeleteConfirmModal from "../components/DeleteConfirmModal";
import InviteAdminModal from "../components/InviteAdminModal";
import { countRecentlyAddedUsers, extractApiErrorMessage } from "../utils/userHelpers";
import { useAuth } from "../auth/context";

const EMPTY_ANALYTICS = {
  totalUsers: 0,
  newUsersThisMonth: 0,
  averageAge: null,
  registrations: [],
  recentUsers: [],
};

/**
 * `Home` workspace component.
 *
 * @param {Object} props - Component properties.
 * @param {"dashboard"|"users"} [props.view="dashboard"] - Active navigation view.
 * @returns {JSX.Element} Full UserSpace workspace layout.
 */
function Home({ view = "dashboard" }) {
  const { admin, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [analytics, setAnalytics] = useState(EMPTY_ANALYTICS);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal state for Add / Edit user
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // Modal state for Delete confirmation
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [invitation, setInvitation] = useState(null);
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState("");

  const refreshAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    try {
      const response = await api.get("/analytics");
      setAnalytics(response.data);
      setAnalyticsError(null);
    } catch (err) {
      setAnalyticsError(extractApiErrorMessage(err, "Unable to load dashboard analytics."));
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (view !== "dashboard") return undefined;

    let isMounted = true;
    api
      .get("/analytics")
      .then((response) => {
        if (!isMounted) return;
        setAnalytics(response.data);
        setAnalyticsError(null);
      })
      .catch((err) => {
        if (isMounted) {
          setAnalyticsError(extractApiErrorMessage(err, "Unable to load dashboard analytics."));
        }
      })
      .finally(() => {
        if (isMounted) setAnalyticsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [view]);

  // Initial fetch on mount (state updates occur only after async resolution)
  useEffect(() => {
    let isMounted = true;

    api
      .get("/")
      .then((response) => {
        if (!isMounted) return;
        setUsers(Array.isArray(response.data) ? response.data : []);
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(extractApiErrorMessage(err, "Unable to fetch users from the server."));
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  /**
   * Re-fetches all users from the backend API (used after mutations or retry clicks).
   */
  const refreshUsers = useCallback(async ({ showSkeleton = false } = {}) => {
    if (showSkeleton) {
      setLoading(true);
    }
    try {
      const response = await api.get("/");
      setUsers(Array.isArray(response.data) ? response.data : []);
      setError(null);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Unable to fetch users from the server."));
    } finally {
      if (showSkeleton) {
        setLoading(false);
      }
    }
  }, []);

  // Filter users client-side by name, email, or age
  const filteredUsers = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return users;

    return users.filter((user) => {
      const name = String(user?.name ?? "").toLowerCase();
      const email = String(user?.email ?? "").toLowerCase();
      const age = String(user?.age ?? "");
      return name.includes(term) || email.includes(term) || age.includes(term);
    });
  }, [users, searchQuery]);

  const recentUsersCount = useMemo(() => countRecentlyAddedUsers(users), [users]);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
    } catch {
      toast.error("Could not sign out. Check your connection and try again.");
    }
  }, [logout]);

  const handleInviteAdmin = useCallback(async () => {
    setInviteModalOpen(true);
    setInvitation(null);
    setInviteError("");
    setInviteLoading(true);
    try {
      const { data } = await authApi.post("/invitations");
      setInvitation(data);
    } catch (requestError) {
      setInviteError(requestError.response?.data?.message || "Unable to create an invitation.");
    } finally {
      setInviteLoading(false);
    }
  }, []);

  const handleOpenCreateModal = useCallback(() => {
    setEditingUser(null);
    setUserModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((user) => {
    setEditingUser(user);
    setUserModalOpen(true);
  }, []);

  const handleCloseUserModal = useCallback(() => {
    setUserModalOpen(false);
    setEditingUser(null);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!userToDelete?._id) return;

    setDeleting(true);
    try {
      await api.delete(`/${userToDelete._id}`);
      toast.success("User deleted successfully!");
      setUserToDelete(null);
      await Promise.all([refreshUsers(), refreshAnalytics()]);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to delete user."));
    } finally {
      setDeleting(false);
    }
  }, [userToDelete, refreshUsers, refreshAnalytics]);

  return (
    <div className="us-app-shell">
      <Header
        totalUsers={users.length}
        recentUsersCount={recentUsersCount}
        hasApiError={Boolean(error)}
        onAddUser={handleOpenCreateModal}
        adminEmail={admin?.email}
        onLogout={handleLogout}
        onInviteAdmin={handleInviteAdmin}
      />

      <main className="us-main">
        {view === "dashboard" && (
          <>
            <DashboardHero onAddUser={handleOpenCreateModal} />
            <DashboardAnalytics
              analytics={analytics}
              loading={analyticsLoading}
              error={analyticsError}
              onRetry={refreshAnalytics}
            />
          </>
        )}

        <UserTable
          users={filteredUsers}
          totalCount={users.length}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onClearSearch={() => setSearchQuery("")}
          loading={loading}
          error={error}
          onRetry={() => refreshUsers({ showSkeleton: true })}
          onAddUser={handleOpenCreateModal}
          onEditUser={handleOpenEditModal}
          onDeleteUser={(user) => setUserToDelete(user)}
        />
      </main>

      {/* Add / Edit User Modal */}
      {userModalOpen && (
        <UserModal
          key={editingUser?._id || "create-user"}
          selectedUser={editingUser}
          onClose={handleCloseUserModal}
          onSuccess={() => {
            refreshUsers();
            if (view === "dashboard") refreshAnalytics();
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        user={userToDelete}
        deleting={deleting}
        onClose={() => setUserToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
      {inviteModalOpen && (
        <InviteAdminModal
          invitation={invitation}
          loading={inviteLoading}
          error={inviteError}
          onClose={() => setInviteModalOpen(false)}
        />
      )}
    </div>
  );
}

export default Home;
