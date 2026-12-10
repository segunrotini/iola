const express = require("express");
const {
  getAdminEnquiries,
  getAdminFollowUps,
  getAdminEnquiryById,
  updateAdminEnquiry,
} = require("../controllers/adminEnquiryController");

const router = express.Router();

router.get("/", getAdminEnquiries);
router.get("/follow-ups", getAdminFollowUps);
router.get("/:id", getAdminEnquiryById);
router.patch("/:id", updateAdminEnquiry);

module.exports = router;
