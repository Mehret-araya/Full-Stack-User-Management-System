/**
 * @fileoverview Pure helper utilities for UserSpace UI rendering, statistics,
 * form validation, and backend error formatting.
 */

// Tasteful avatar color pairs tuned to the UserSpace purple/indigo palette
const AVATAR_PALETTES = [
  { bg: "#EDEAFF", color: "#5145CD" },
  { bg: "#E0F2FE", color: "#0369A1" },
  { bg: "#E6F7F1", color: "#16A37A" },
  { bg: "#FEF3DC", color: "#B7791F" },
  { bg: "#FCE8EE", color: "#C5305B" },
  { bg: "#EDE9FE", color: "#6D28D9" },
];

/**
 * Generates up to two uppercase initials from a user's full name.
 *
 * @param {string} name - User's full name.
 * @returns {string} 1–2 character initials fallbacking to `"?"`.
 */
export function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Picks a deterministic avatar background and text color pair from a user's name.
 *
 * @param {string} name - User's full name.
 * @returns {{ bg: string, color: string }} Color pair for inline avatar styling.
 */
export function getAvatarColors(name = "") {
  let hash = 0;
  const normalized = String(name).trim().toLowerCase();
  for (let i = 0; i < normalized.length; i += 1) {
    hash = normalized.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_PALETTES.length;
  return AVATAR_PALETTES[index];
}

/**
 * Counts users whose `createdAt` timestamp falls within the last 7 days.
 * Only inspects real timestamps returned by MongoDB (`timestamps: true`).
 *
 * @param {Array<Object>} users - Array of user documents from the API.
 * @returns {number} Number of users created in the last 7 days.
 */
export function countRecentlyAddedUsers(users = []) {
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return users.reduce((count, user) => {
    if (!user?.createdAt) return count;
    const createdTime = new Date(user.createdAt).getTime();
    if (!Number.isNaN(createdTime) && createdTime >= sevenDaysAgo) {
      return count + 1;
    }
    return count;
  }, 0);
}

/**
 * Computes the rounded average age across real user records, or `null` if none exist.
 *
 * @param {Array<Object>} users - Array of user documents from the API.
 * @returns {number|null} Rounded average age or `null`.
 */
export function getAverageAge(users = []) {
  const validAges = users
    .map((user) => Number(user?.age))
    .filter((age) => Number.isFinite(age) && age >= 1);

  if (validAges.length === 0) return null;
  const total = validAges.reduce((sum, age) => sum + age, 0);
  return Math.round(total / validAges.length);
}

/**
 * Validates user form input fields client-side to mirror backend Mongoose rules.
 *
 * @param {{ name: string, email: string, age: string|number }} values - Form values.
 * @returns {{ name?: string, email?: string, age?: string }} Validation errors keyed by field.
 */
export function validateUserForm(values) {
  const errors = {};
  const trimmedName = String(values.name ?? "").trim();
  const trimmedEmail = String(values.email ?? "").trim();
  const parsedAge = Number(values.age);

  if (!trimmedName) {
    errors.name = "Full name is required.";
  }

  if (!trimmedEmail) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  if (values.age === "" || values.age === null || values.age === undefined) {
    errors.age = "Age is required.";
  } else if (Number.isNaN(parsedAge) || parsedAge < 1) {
    errors.age = "Age must be at least 1.";
  } else if (!Number.isInteger(parsedAge)) {
    errors.age = "Age must be a whole number.";
  }

  return errors;
}

/**
 * Formats an Axios or backend error response into a clear user-facing message.
 *
 * @param {any} error - Error thrown by Axios or the backend API.
 * @param {string} fallback - Default message if no specific error text exists.
 * @returns {string} Friendly error message.
 */
export function extractApiErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  const serverMessage = error?.response?.data?.message;
  if (typeof serverMessage === "string" && serverMessage.trim()) {
    if (serverMessage.includes("E11000") && serverMessage.toLowerCase().includes("email")) {
      return "A user with this email address already exists.";
    }
    return serverMessage;
  }

  if (error?.message === "Network Error") {
    return "Cannot connect to the backend API server. Verify it is running on http://localhost:5000.";
  }

  return error?.message || fallback;
}
