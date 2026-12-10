const bcrypt = require("bcryptjs");
const readline = require("node:readline");
require("dotenv").config();

const connectDB = require("../src/config/db");
const Admin = require("../src/models/Admin");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_BYTES = 72;

class AdminSetupError extends Error {}

function ask(question) {
  const prompt = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    prompt.question(question, (answer) => {
      prompt.close();
      resolve(answer);
    });
  });
}

function askHidden(question) {
  const input = process.stdin;

  if (!input.isTTY || typeof input.setRawMode !== "function") {
    throw new AdminSetupError("Run this command in an interactive terminal.");
  }

  return new Promise((resolve, reject) => {
    let value = "";
    const onData = (chunk) => {
      for (const character of chunk.toString("utf8")) {
        if (character === "\u0003") {
          input.off("data", onData);
          input.setRawMode(false);
          input.pause();
          reject(new AdminSetupError("Admin setup cancelled."));
          return;
        }

        if (character === "\r" || character === "\n") {
          input.off("data", onData);
          input.setRawMode(false);
          input.pause();
          process.stdout.write("\n");
          resolve(value);
          return;
        }

        if (character === "\u0008" || character === "\u007f") {
          value = value.slice(0, -1);
        } else if (character >= " ") {
          value += character;
        }
      }
    };

    process.stdout.write(question);
    input.setRawMode(true);
    input.resume();
    input.on("data", onData);
  });
}

async function createAdmin() {
  if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32 ||
    /replace_with|placeholder|change_me|your_jwt_secret/i.test(
      process.env.JWT_SECRET,
    )
  ) {
    throw new AdminSetupError("Configure a strong JWT_SECRET in backend/.env first.");
  }

  const email = (await ask("Administrator email: ")).trim().toLowerCase();
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    throw new AdminSetupError("Enter a valid administrator email address.");
  }

  const password = await askHidden("Password (input hidden): ");
  const confirmation = await askHidden("Confirm password (input hidden): ");
  if (
    password.length < MIN_PASSWORD_LENGTH ||
    Buffer.byteLength(password, "utf8") > MAX_PASSWORD_BYTES
  ) {
    throw new AdminSetupError(
      "Password must be at least 12 characters and no more than 72 UTF-8 bytes.",
    );
  }
  if (password !== confirmation) {
    throw new AdminSetupError("Passwords do not match.");
  }

  await connectDB();
  await Admin.init();
  if ((await Admin.countDocuments()) > 0) {
    throw new AdminSetupError("An administrator already exists; setup will not create another.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.create({ email, passwordHash });
  console.log("Initial administrator account created.");
}

createAdmin()
  .catch((error) => {
    if (error instanceof AdminSetupError) {
      console.error(error.message);
    } else {
      console.error(
        "Unable to create the administrator account. Check backend configuration and database availability.",
      );
    }
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = require("mongoose");
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
