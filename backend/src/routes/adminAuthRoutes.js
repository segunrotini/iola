const express = require("express");
const {
  deleteAdminAccount,
  getAdminAccount,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  updateAdminEmail,
  updateAdminPassword,
} = require("../controllers/adminAuthController");

const router = express.Router();

router.post("/auth/login", loginAdmin);
router.post("/auth/logout", logoutAdmin);
router.get("/auth/me", getCurrentAdmin);
router.get("/account", getAdminAccount);
router.patch("/account/email", updateAdminEmail);
router.patch("/account/password", updateAdminPassword);
router.delete("/account", deleteAdminAccount);

module.exports = router;
