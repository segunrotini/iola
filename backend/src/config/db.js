const mongoose = require("mongoose");
const dns = require("node:dns");

function redactSensitiveValues(value) {
  let message = String(value);
  const uri = process.env.MONGODB_URI || "";
  const credentials = uri.match(/^mongodb(?:\+srv)?:\/\/([^:/@]+):([^@]*)@/);
  const secrets = [uri, process.env.JWT_SECRET];

  if (credentials) {
    secrets.push(credentials[1], credentials[2]);
    try {
      secrets.push(decodeURIComponent(credentials[1]), decodeURIComponent(credentials[2]));
    } catch {
      // Keep the original encoded values in the redaction list.
    }
  }

  message = message.replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, "[REDACTED_MONGODB_URI]");

  for (const secret of secrets) {
    if (secret) {
      message = message.split(secret).join("[REDACTED]");
    }
  }

  return message;
}

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured.");
  }

  try {
    const dnsServers = process.env.MONGODB_DNS_SERVERS?.split(",")
      .map((server) => server.trim())
      .filter(Boolean);

    if (dnsServers?.length) {
      dns.setServers(dnsServers);
    }

    await mongoose.connect(uri);
    console.log("MongoDB connected successfully.");
  } catch (error) {
    console.error("MongoDB connection failed.");
    console.error("MongoDB error:", {
      name: redactSensitiveValues(error?.name || "Error"),
      message: redactSensitiveValues(error?.message || String(error)),
      ...(error?.code !== undefined
        ? { code: redactSensitiveValues(error.code) }
        : {}),
    });
    throw error;
  }
}

module.exports = connectDB;