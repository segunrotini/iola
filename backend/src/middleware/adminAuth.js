const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");

const SESSION_COOKIE = "iola_admin_session";
const SESSION_MAX_AGE = 8 * 60 * 60 * 1000;

function getAllowedOrigins() {
  const configuredOrigins = process.env.FRONTEND_ORIGINS
    ?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (configuredOrigins?.length) {
    return configuredOrigins;
  }

  if (process.env.NODE_ENV !== "production") {
    return ["http://localhost:5173", "http://127.0.0.1:5173"];
  }

  return [];
}

function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/admin",
    maxAge: SESSION_MAX_AGE,
  };
}

function getSessionToken(req) {
  const cookieHeader = req.headers.cookie || "";
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));

  if (!cookie) {
    return null;
  }

  try {
    return decodeURIComponent(cookie.slice(SESSION_COOKIE.length + 1));
  } catch {
    return null;
  }
}

async function authenticateAdmin(req, res, next) {
  const token = getSessionToken(req);

  if (!token || !process.env.JWT_SECRET) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      issuer: "iola-backend",
      audience: "iola-admin",
    });
    if (typeof payload !== "object" || typeof payload.sub !== "string") {
      return res.status(401).json({ message: "Authentication required." });
    }

    const admin = await Admin.findById(payload.sub)
      .select("_id email +sessionVersion")
      .lean();
    if (
      !admin ||
      !Number.isInteger(payload.sessionVersion) ||
      payload.sessionVersion !== (admin.sessionVersion || 0)
    ) {
      return res.status(401).json({ message: "Authentication required." });
    }

    req.admin = {
      id: admin._id.toString(),
      email: admin.email,
      sessionVersion: admin.sessionVersion || 0,
    };
    return next();
  } catch {
    return res.status(401).json({ message: "Authentication required." });
  }
}

function protectAdminApi(req, res, next) {
  const pathname = req.originalUrl.split("?")[0].replace(/\/+$/, "");
  const isPublicAuthAction =
    req.method === "POST" &&
    ["/api/admin/auth/login", "/api/admin/auth/logout"].includes(pathname);

  if (req.method !== "GET" && req.method !== "HEAD") {
    const origin = req.get("origin");
    if (!origin || !getAllowedOrigins().includes(origin)) {
      return res.status(403).json({ message: "Request origin is not allowed." });
    }
  }

  if (isPublicAuthAction) {
    return next();
  }

  return authenticateAdmin(req, res, next);
}

module.exports = {
  SESSION_COOKIE,
  authenticateAdmin,
  getAllowedOrigins,
  getSessionCookieOptions,
  protectAdminApi,
};
