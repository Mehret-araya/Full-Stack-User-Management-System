import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import express from "express";
import { once } from "node:events";
import test from "node:test";
import AdminSession from "../models/AdminSession.js";
import Admin from "../models/Admin.js";
import AdminInvite from "../models/AdminInvite.js";
import User from "../models/User.js";
import { getCurrentAdmin, login, logout } from "../controllers/authController.js";
import requireAuth from "../middleware/requireAuth.js";
import {
  bootstrapAdmin,
  hashInvitationCode,
  initializeAuth,
  SESSION_COOKIE_NAME,
} from "../utils/auth.js";
import { registerAdmin } from "../controllers/authController.js";
import authRoutes from "../routes/authRoutes.js";
import userRoutes from "../routes/userRoutes.js";

function makeResponse() {
  return {
    statusCode: null,
    body: null,
    headers: {},
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    cookie(name, value, options) { this.headers.setCookie = { name, value, options }; return this; },
    clearCookie(name, options) { this.headers.clearCookie = { name, options }; return this; },
    end() { this.ended = true; return this; },
  };
}

async function configureTestAuth() {
  await initializeAuth({
    JWT_SECRET: "test-secret-that-is-longer-than-thirty-two-characters",
  });
}

async function mockAdminAccount(t) {
  const originalFindOne = Admin.findOne;
  const passwordHash = await bcrypt.hash("correct-horse-battery-staple", 4);
  Admin.findOne = () => ({
    select: async () => ({
      _id: "admin-id",
      email: "owner@example.test",
      passwordHash,
    }),
  });
  t.after(() => { Admin.findOne = originalFindOne; });
}

test("admin login, protected access, and logout invalidate the session", async (t) => {
  await configureTestAuth();
  await mockAdminAccount(t);
  const originalCreate = AdminSession.create;
  const originalExists = AdminSession.exists;
  const originalDeleteOne = AdminSession.deleteOne;
  const sessions = new Map();
  AdminSession.create = async (session) => {
    sessions.set(session.tokenId, session);
    return session;
  };
  AdminSession.exists = async ({ tokenId, expiresAt }) => {
    const session = sessions.get(tokenId);
    return session && session.expiresAt > expiresAt.$gt ? { _id: tokenId } : null;
  };
  AdminSession.deleteOne = async ({ tokenId }) => ({ deletedCount: Number(sessions.delete(tokenId)) });
  t.after(() => {
    AdminSession.create = originalCreate;
    AdminSession.exists = originalExists;
    AdminSession.deleteOne = originalDeleteOne;
  });

  const invalidLoginResponse = makeResponse();
  await login({ body: { email: "owner@example.test", password: "not-the-password" } }, invalidLoginResponse);
  assert.equal(invalidLoginResponse.statusCode, 401);
  assert.equal(invalidLoginResponse.headers.setCookie, undefined);

  const loginResponse = makeResponse();
  await login({ body: { email: " OWNER@example.test ", password: "correct-horse-battery-staple" } }, loginResponse);
  assert.equal(loginResponse.statusCode, 200);
  assert.equal(loginResponse.body.admin.email, "owner@example.test");
  assert.equal(loginResponse.headers.setCookie.name, SESSION_COOKIE_NAME);
  assert.equal(loginResponse.headers.setCookie.options.httpOnly, true);
  assert.equal(loginResponse.headers.setCookie.options.sameSite, "strict");

  const cookieHeader = `${SESSION_COOKIE_NAME}=${loginResponse.headers.setCookie.value}`;
  const protectedRequest = { headers: { cookie: cookieHeader } };
  const protectedResponse = makeResponse();
  let passed = false;
  await requireAuth(protectedRequest, protectedResponse, () => { passed = true; });
  assert.equal(passed, true);
  assert.equal(protectedRequest.admin.email, "owner@example.test");

  const currentAdminResponse = makeResponse();
  getCurrentAdmin(protectedRequest, currentAdminResponse);
  assert.deepEqual(currentAdminResponse.body, { admin: { id: "admin-id", email: "owner@example.test" } });

  const logoutResponse = makeResponse();
  await logout({ headers: { cookie: cookieHeader } }, logoutResponse);
  assert.equal(logoutResponse.statusCode, 204);
  assert.equal(logoutResponse.headers.clearCookie.name, SESSION_COOKIE_NAME);
  assert.equal(sessions.size, 0);

  const rejectedResponse = makeResponse();
  await requireAuth(protectedRequest, rejectedResponse, () => { passed = true; });
  assert.equal(rejectedResponse.statusCode, 401);
});

test("protected API middleware rejects a request without a session cookie", async () => {
  const response = makeResponse();
  let passed = false;
  await requireAuth({ headers: {} }, response, () => { passed = true; });
  assert.equal(passed, false);
  assert.equal(response.statusCode, 401);
  assert.deepEqual(response.body, { message: "Authentication required." });
});

test("HTTP login, protected user API, current admin, and logout flow", async (t) => {
  await configureTestAuth();
  await mockAdminAccount(t);
  const originalCreate = AdminSession.create;
  const originalExists = AdminSession.exists;
  const originalDeleteOne = AdminSession.deleteOne;
  const originalFind = User.find;
  const sessions = new Map();
  AdminSession.create = async (session) => {
    sessions.set(session.tokenId, session);
    return session;
  };
  AdminSession.exists = async ({ tokenId, expiresAt }) => {
    const session = sessions.get(tokenId);
    return session && session.expiresAt > expiresAt.$gt ? { _id: tokenId } : null;
  };
  AdminSession.deleteOne = async ({ tokenId }) => ({ deletedCount: Number(sessions.delete(tokenId)) });
  User.find = async () => [];
  t.after(() => {
    AdminSession.create = originalCreate;
    AdminSession.exists = originalExists;
    AdminSession.deleteOne = originalDeleteOne;
    User.find = originalFind;
  });

  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => {
    server.closeAllConnections();
    server.close(resolve);
  }));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const protectedResponse = await fetch(`${baseUrl}/api/users`);
  assert.equal(protectedResponse.status, 401);

  const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json", connection: "close" },
    body: JSON.stringify({ email: "owner@example.test", password: "correct-horse-battery-staple" }),
  });
  assert.equal(loginResponse.status, 200);
  const setCookie = loginResponse.headers.get("set-cookie");
  assert.match(setCookie, /HttpOnly/i);
  const cookie = setCookie.match(/userspace_session=([^;]+)/)?.[0];
  assert.ok(cookie);

  const meResponse = await fetch(`${baseUrl}/api/auth/me`, { headers: { cookie, connection: "close" } });
  assert.equal(meResponse.status, 200);
  assert.deepEqual((await meResponse.json()).admin, { id: "admin-id", email: "owner@example.test" });

  const usersResponse = await fetch(`${baseUrl}/api/users`, { headers: { cookie, connection: "close" } });
  assert.equal(usersResponse.status, 200);
  assert.deepEqual(await usersResponse.json(), []);

  const logoutResponse = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: { cookie, connection: "close" },
  });
  assert.equal(logoutResponse.status, 204);
  assert.match(logoutResponse.headers.get("set-cookie"), /userspace_session=;/);

  const afterLogoutResponse = await fetch(`${baseUrl}/api/users`, { headers: { cookie, connection: "close" } });
  assert.equal(afterLogoutResponse.status, 401);
});

test("bootstrap stores only a bcrypt hash and does not replace an existing admin", async (t) => {
  await initializeAuth({ JWT_SECRET: "test-secret-that-is-longer-than-thirty-two-characters" });
  const originalFindOne = Admin.findOne;
  const originalCreate = Admin.create;
  let storedAdmin = null;
  let createCalls = 0;
  Admin.findOne = () => ({ select: async () => storedAdmin });
  Admin.create = async (document) => {
    createCalls += 1;
    storedAdmin = { ...document, _id: "new-admin-id" };
    return storedAdmin;
  };
  t.after(() => {
    Admin.findOne = originalFindOne;
    Admin.create = originalCreate;
  });

  const credentials = {
    ADMIN_EMAIL: "first-admin@example.test",
    ADMIN_PASSWORD: "a-unique-test-password",
  };
  await bootstrapAdmin(credentials);
  assert.equal(storedAdmin.email, credentials.ADMIN_EMAIL);
  assert.notEqual(storedAdmin.passwordHash, credentials.ADMIN_PASSWORD);
  assert.equal(await bcrypt.compare(credentials.ADMIN_PASSWORD, storedAdmin.passwordHash), true);

  await bootstrapAdmin({ ADMIN_EMAIL: "another@example.test", ADMIN_PASSWORD: "another-long-password" });
  assert.equal(createCalls, 1);
  assert.equal(storedAdmin.email, credentials.ADMIN_EMAIL);
});

test("invited registration validates input, hashes password, rejects duplicates, and permits login", async (t) => {
  await configureTestAuth();

  const originalFindOne = Admin.findOne;
  const originalAdminExists = Admin.exists;
  const originalAdminCreate = Admin.create;
  const originalInviteCreate = AdminInvite.create;
  const originalInviteExists = AdminInvite.exists;
  const originalInviteConsume = AdminInvite.findOneAndDelete;
  const originalSessionCreate = AdminSession.create;
  const originalSessionExists = AdminSession.exists;
  const originalSessionDelete = AdminSession.deleteOne;

  const ownerPasswordHash = await bcrypt.hash("owner-test-password", 4);
  const admins = new Map([[
    "owner@example.test",
    { _id: "owner-id", email: "owner@example.test", passwordHash: ownerPasswordHash },
  ]]);
  const invitations = new Map();
  const sessions = new Map();

  Admin.findOne = ({ email }) => ({ select: async () => admins.get(email) ?? null });
  Admin.exists = async ({ email }) => admins.has(email);
  Admin.create = async (document) => {
    if (admins.has(document.email)) {
      const duplicate = new Error("duplicate key");
      duplicate.code = 11000;
      throw duplicate;
    }
    const admin = { ...document, _id: `admin-${admins.size}` };
    admins.set(document.email, admin);
    return admin;
  };
  AdminInvite.create = async (document) => {
    invitations.set(document.tokenHash, document);
    return document;
  };
  AdminInvite.exists = async ({ tokenHash, expiresAt }) => {
    const invite = invitations.get(tokenHash);
    return invite && invite.expiresAt > expiresAt.$gt ? { _id: tokenHash } : null;
  };
  AdminInvite.findOneAndDelete = async ({ tokenHash, expiresAt }) => {
    const invite = invitations.get(tokenHash);
    if (!invite || invite.expiresAt <= expiresAt.$gt) return null;
    invitations.delete(tokenHash);
    return invite;
  };
  AdminSession.create = async (session) => {
    sessions.set(session.tokenId, session);
    return session;
  };
  AdminSession.exists = async ({ tokenId, expiresAt }) => {
    const session = sessions.get(tokenId);
    return session && session.expiresAt > expiresAt.$gt ? { _id: tokenId } : null;
  };
  AdminSession.deleteOne = async ({ tokenId }) => ({ deletedCount: Number(sessions.delete(tokenId)) });

  t.after(() => {
    Admin.findOne = originalFindOne;
    Admin.exists = originalAdminExists;
    Admin.create = originalAdminCreate;
    AdminInvite.create = originalInviteCreate;
    AdminInvite.exists = originalInviteExists;
    AdminInvite.findOneAndDelete = originalInviteConsume;
    AdminSession.create = originalSessionCreate;
    AdminSession.exists = originalSessionExists;
    AdminSession.deleteOne = originalSessionDelete;
  });

  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => {
    server.closeAllConnections();
    server.close(resolve);
  }));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const registration = {
    name: "New Admin",
    email: "new-admin@example.test",
    password: "Strong-password-2026!",
    confirmPassword: "Strong-password-2026!",
  };

  const publicInviteResponse = await fetch(`${baseUrl}/api/auth/invitations`, { method: "POST" });
  assert.equal(publicInviteResponse.status, 401);
  const noInvitationResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json", connection: "close" },
    body: JSON.stringify(registration),
  });
  assert.equal(noInvitationResponse.status, 403);
  assert.equal(admins.size, 1);

  const ownerLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json", connection: "close" },
    body: JSON.stringify({ email: "owner@example.test", password: "owner-test-password" }),
  });
  assert.equal(ownerLogin.status, 200);
  const ownerCookie = ownerLogin.headers.get("set-cookie").match(/userspace_session=([^;]+)/)?.[0];
  assert.ok(ownerCookie);

  const createInvitation = async () => fetch(`${baseUrl}/api/auth/invitations`, {
    method: "POST",
    headers: { cookie: ownerCookie, connection: "close" },
  });
  const invitationResponse = await createInvitation();
  assert.equal(invitationResponse.status, 201);
  const { invitationCode } = await invitationResponse.json();
  const tokenHash = createHash("sha256").update(invitationCode).digest("hex");
  assert.equal(invitations.has(tokenHash), true);

  const savedExpiry = invitations.get(tokenHash).expiresAt;
  invitations.get(tokenHash).expiresAt = new Date(Date.now() - 1000);
  const expiredInvitationResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json", connection: "close" },
    body: JSON.stringify({ ...registration, invitationCode }),
  });
  assert.equal(expiredInvitationResponse.status, 403);
  invitations.get(tokenHash).expiresAt = savedExpiry;

  const weakPasswordResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json", connection: "close" },
    body: JSON.stringify({ ...registration, password: "weakpassword", confirmPassword: "weakpassword", invitationCode }),
  });
  assert.equal(weakPasswordResponse.status, 400);
  assert.equal(invitations.has(tokenHash), true);

  const registerResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json", connection: "close" },
    body: JSON.stringify({ ...registration, invitationCode }),
  });
  assert.equal(registerResponse.status, 201);
  assert.deepEqual(await registerResponse.json(), { message: "Account created. You can now sign in." });
  assert.equal(invitations.has(tokenHash), false);
  const newAdmin = admins.get(registration.email);
  assert.equal(newAdmin.name, registration.name);
  assert.notEqual(newAdmin.passwordHash, registration.password);
  assert.equal(await bcrypt.compare(registration.password, newAdmin.passwordHash), true);

  const reuseInvitationResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json", connection: "close" },
    body: JSON.stringify({ ...registration, invitationCode }),
  });
  assert.equal(reuseInvitationResponse.status, 403);

  const duplicateInvitationResponse = await createInvitation();
  const { invitationCode: duplicateInvite } = await duplicateInvitationResponse.json();
  const duplicateResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json", connection: "close" },
    body: JSON.stringify({ ...registration, invitationCode: duplicateInvite }),
  });
  assert.equal(duplicateResponse.status, 409);

  const newAdminLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json", connection: "close" },
    body: JSON.stringify({ email: registration.email, password: registration.password }),
  });
  assert.equal(newAdminLogin.status, 200);
});

test("bootstrap invitation code is stored hashed and only accepts the exact code once", async (t) => {
  await configureTestAuth();
  const originals = {
    adminFindOne: Admin.findOne,
    adminExists: Admin.exists,
    adminCreate: Admin.create,
    inviteCreate: AdminInvite.create,
    inviteDeleteMany: AdminInvite.deleteMany,
    inviteExists: AdminInvite.exists,
    inviteFindOneAndDelete: AdminInvite.findOneAndDelete,
  };
  const adminRecords = [];
  let bootstrapInvite = null;
  let bootstrapSeedCount = 0;

  Admin.findOne = () => ({ select: async () => adminRecords[0] ?? null });
  Admin.exists = async () => false;
  Admin.create = async (document) => {
    const admin = { ...document, _id: "registered-admin-id" };
    adminRecords.push(admin);
    return admin;
  };
  AdminInvite.deleteMany = async ({ source }) => {
    if (source === "bootstrap") bootstrapInvite = null;
    return { deletedCount: 0 };
  };
  AdminInvite.create = async (document) => {
    bootstrapInvite = document;
    bootstrapSeedCount += 1;
    return document;
  };
  AdminInvite.exists = async ({ tokenHash, expiresAt }) => (
    bootstrapInvite
      && bootstrapInvite.tokenHash === tokenHash
      && bootstrapInvite.expiresAt > expiresAt.$gt
      ? { _id: tokenHash }
      : null
  );
  AdminInvite.findOneAndDelete = async ({ tokenHash, expiresAt }) => {
    if (!bootstrapInvite || bootstrapInvite.tokenHash !== tokenHash || bootstrapInvite.expiresAt <= expiresAt.$gt) {
      return null;
    }
    const consumed = bootstrapInvite;
    bootstrapInvite = null;
    return consumed;
  };
  t.after(() => {
    Admin.findOne = originals.adminFindOne;
    Admin.exists = originals.adminExists;
    Admin.create = originals.adminCreate;
    AdminInvite.create = originals.inviteCreate;
    AdminInvite.deleteMany = originals.inviteDeleteMany;
    AdminInvite.exists = originals.inviteExists;
    AdminInvite.findOneAndDelete = originals.inviteFindOneAndDelete;
  });

  const configuredCode = "a".repeat(64);
  await assert.rejects(
    bootstrapAdmin({ ADMIN_INVITATION_CODE: "short-code" }),
    /64 hexadecimal characters/,
  );
  await bootstrapAdmin({ ADMIN_INVITATION_CODE: configuredCode });
  assert.equal(adminRecords.length, 0);
  assert.equal(bootstrapSeedCount, 1);
  assert.equal(bootstrapInvite.tokenHash, hashInvitationCode(configuredCode));
  assert.notEqual(bootstrapInvite.tokenHash, configuredCode);
  assert.equal(bootstrapInvite.source, "bootstrap");

  const registration = {
    name: "First Admin",
    email: "first-admin@example.test",
    password: "Strong-password-2026!",
    confirmPassword: "Strong-password-2026!",
  };
  const invalidResponse = makeResponse();
  await registerAdmin({ body: { ...registration, invitationCode: "b".repeat(64) } }, invalidResponse);
  assert.equal(invalidResponse.statusCode, 403);
  assert.equal(adminRecords.length, 0);

  const validResponse = makeResponse();
  await registerAdmin({ body: { ...registration, invitationCode: configuredCode } }, validResponse);
  assert.equal(validResponse.statusCode, 201);
  assert.equal(JSON.stringify(validResponse.body).includes(configuredCode), false);
  assert.equal(adminRecords.length, 1);
  assert.equal(await bcrypt.compare(registration.password, adminRecords[0].passwordHash), true);

  await bootstrapAdmin({ ADMIN_INVITATION_CODE: configuredCode });
  assert.equal(bootstrapSeedCount, 1);
  assert.equal(bootstrapInvite, null);

  const reusedResponse = makeResponse();
  await registerAdmin({ body: { ...registration, invitationCode: configuredCode } }, reusedResponse);
  assert.equal(reusedResponse.statusCode, 403);
  assert.match(reusedResponse.body.message, /signed-in administrator/i);
});
