const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const {
  SESSION_COOKIE,
  getSessionCookieOptions,
} = require("../middleware/adminAuth");

const MAX_PASSWORD_BYTES = 72;
const MIN_PASSWORD_LENGTH = 12;

function isValidPassword(password) {
  return (
    typeof password === "string" &&
    password.length >= MIN_PASSWORD_LENGTH &&
    Buffer.byteLength(password, "utf8") <= MAX_PASSWORD_BYTES
  );
}

function issueSessionCookie(admin, res) {
  const token = jwt.sign(
    { sessionVersion: admin.sessionVersion || 0 },
    process.env.JWT_SECRET,
    {
      subject: admin._id.toString(),
      expiresIn: "8h",
      issuer: "iola-backend",
      audience: "iola-admin",
    },
  );

  res.cookie(SESSION_COOKIE, token, getSessionCookieOptions());
}

function isValidEmail(email) {
  return (
    typeof email === "string" &&
    email.trim().length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  );
}

async function loginAdmin(req, res) {
  const { email, password } = req.body || {};
  if (
    !isValidEmail(email) ||
    typeof password !== "string" ||
    password.length === 0 ||
    Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES
  ) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    return res.status(503).json({ message: "Admin authentication is unavailable." });
  }

  try {
    const admin = await Admin.findOne({ email: email.trim().toLowerCase() })
      .select("+passwordHash +sessionVersion");
    const passwordMatches =
      admin && (await bcrypt.compare(password, admin.passwordHash));

    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    issueSessionCookie(admin, res);
    return res.status(200).json({
      message: "Signed in successfully.",
      admin: { id: admin._id.toString(), email: admin.email },
    });
  } catch {
    return res.status(500).json({ message: "Unable to sign in right now." });
  }
}

function logoutAdmin(req, res) {
  res.clearCookie(SESSION_COOKIE, getSessionCookieOptions());
  return res.status(200).json({ message: "Signed out successfully." });
}

function getCurrentAdmin(req, res) {
  return res
    .status(200)
    .json({ admin: { id: req.admin.id, email: req.admin.email } });
}

async function getAdminAccount(req, res) {
  return res.status(200).json({
    account: { email: req.admin.email },
  });
}

async function updateAdminEmail(req, res) {
  const { email, currentPassword } = req.body || {};
  if (
    !isValidEmail(email) ||
    typeof currentPassword !== "string" ||
    currentPassword.length === 0 ||
    Buffer.byteLength(currentPassword, "utf8") > MAX_PASSWORD_BYTES
  ) {
    return res.status(400).json({ message: "Enter a valid email and current password." });
  }

  try {
    const admin = await Admin.findById(req.admin.id).select(
      "+passwordHash +sessionVersion",
    );
    if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    admin.email = email.trim().toLowerCase();
    await admin.save();

    return res.status(200).json({
      message: "Email address updated successfully.",
      account: { email: admin.email },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "That email address is already in use." });
    }
    return res.status(500).json({ message: "Unable to update the email address right now." });
  }
}

async function updateAdminPassword(req, res) {
  const { currentPassword, newPassword } = req.body || {};
  if (
    typeof currentPassword !== "string" ||
    currentPassword.length === 0 ||
    Buffer.byteLength(currentPassword, "utf8") > MAX_PASSWORD_BYTES ||
    !isValidPassword(newPassword)
  ) {
    return res.status(400).json({
      message: "Enter your current password and a new password of at least 12 characters.",
    });
  }

  try {
    const admin = await Admin.findById(req.admin.id).select(
      "+passwordHash +sessionVersion",
    );
    if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 12);
    admin.sessionVersion = (admin.sessionVersion || 0) + 1;
    await admin.save();
    issueSessionCookie(admin, res);

    return res.status(200).json({
      message: "Password updated successfully. Other sessions have been signed out.",
    });
  } catch {
    return res.status(500).json({ message: "Unable to update the password right now." });
  }
}

async function deleteAdminAccount(req, res) {
  const { currentPassword, confirmation } = req.body || {};
  if (
    typeof currentPassword !== "string" ||
    currentPassword.length === 0 ||
    Buffer.byteLength(currentPassword, "utf8") > MAX_PASSWORD_BYTES ||
    confirmation !== "DELETE"
  ) {
    return res.status(400).json({
      message: 'Enter your current password and type "DELETE" to confirm.',
    });
  }

  try {
    const admin = await Admin.findById(req.admin.id).select("+passwordHash");
    if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    const result = await Admin.deleteOne({ _id: admin._id });
    if (result.deletedCount !== 1) {
      return res.status(404).json({ message: "Administrator account was not found." });
    }

    res.clearCookie(SESSION_COOKIE, getSessionCookieOptions());
    return res.status(200).json({
      message: "Administrator account deleted. All sessions have been invalidated.",
    });
  } catch {
    return res.status(500).json({ message: "Unable to delete the administrator account right now." });
  }
}

module.exports = {
  deleteAdminAccount,
  getAdminAccount,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  updateAdminEmail,
  updateAdminPassword,
};
