import { User } from "../models/User.js";
import { hashPassword, verifyPassword, createSessionToken } from "../services/authService.js";
import { ensureUserPreference } from "../services/userPreferenceService.js";

function sanitizeUser(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email
  };
}

export async function register(req, res) {
  const {
    username = "",
    email = "",
    password = "",
    confirmPassword = ""
  } = req.body;

  const normalizedUsername = username.trim().toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedUsername || !normalizedEmail || !password || !confirmPassword) {
    res.status(400);
    throw new Error("Username, email, password, and confirm password are required");
  }

  if (password !== confirmPassword) {
    res.status(400);
    throw new Error("Passwords do not match");
  }

  if (password.length < 6) {
    res.status(400);
    throw new Error("Password must be at least 6 characters long");
  }

  const existingUser = await User.findOne({
    $or: [{ username: normalizedUsername }, { email: normalizedEmail }]
  });

  if (existingUser) {
    res.status(409);
    throw new Error("Username or email already exists");
  }

  const { hash, salt } = await hashPassword(password);
  const sessionToken = createSessionToken();
  const user = await User.create({
    username: normalizedUsername,
    email: normalizedEmail,
    passwordHash: hash,
    passwordSalt: salt,
    sessionToken
  });

  await ensureUserPreference(user._id);

  res.status(201).json({
    user: sanitizeUser(user),
    token: sessionToken
  });
}

export async function login(req, res) {
  const { username = "", password = "" } = req.body;
  const normalizedUsername = username.trim().toLowerCase();

  if (!normalizedUsername || !password) {
    res.status(400);
    throw new Error("Username and password are required");
  }

  const user = await User.findOne({ username: normalizedUsername });

  if (!user) {
    res.status(401);
    throw new Error("Invalid username or password");
  }

  const passwordMatches = await verifyPassword(
    password,
    user.passwordSalt,
    user.passwordHash
  );

  if (!passwordMatches) {
    res.status(401);
    throw new Error("Invalid username or password");
  }

  user.sessionToken = createSessionToken();
  await user.save();
  await ensureUserPreference(user._id);

  res.json({
    user: sanitizeUser(user),
    token: user.sessionToken
  });
}

export async function getCurrentUser(req, res) {
  res.json({ user: sanitizeUser(req.user) });
}

export async function logout(req, res) {
  await User.updateOne({ _id: req.user._id }, { $set: { sessionToken: null } });
  res.json({ message: "Logged out successfully" });
}
