require("dotenv").config();

const cors = require("cors");
const express = require("express");
const connectDB = require("./config/db");
const enquiryRoutes = require("./routes/enquiryRoutes");
const adminAuthRoutes = require("./routes/adminAuthRoutes");
const adminDashboardRoutes = require("./routes/adminDashboardRoutes");
const adminEnquiryRoutes = require("./routes/adminEnquiryRoutes");
const {
  getAllowedOrigins,
  protectAdminApi,
} = require("./middleware/adminAuth");

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = getAllowedOrigins();
app.use(
  cors({
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.includes(origin));
    },
    credentials: true,
  }),
);
app.use(express.json());
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/admin", protectAdminApi);
app.use("/api/admin", adminAuthRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/enquiries", adminEnquiryRoutes);

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

async function startServer() {
  if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32 ||
    /replace_with|placeholder|change_me|your_jwt_secret/i.test(
      process.env.JWT_SECRET,
    )
  ) {
    throw new Error("JWT_SECRET must be configured with a strong random secret.");
  }

  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch(() => {
  console.error("Failed to start server.");
  process.exitCode = 1;
});
