const mongoose = require("mongoose");
const Enquiry = require("../models/Enquiry");

const ENQUIRY_STATUSES = [
  "new",
  "contacted",
  "follow-up",
  "converted",
  "archived",
];
const PAGE_SIZE = 25;
const ADMIN_UPDATE_FIELDS = ["status", "adminNotes", "followUpAt"];
const FOLLOW_UP_FILTERS = ["due-today", "overdue", "upcoming", "all"];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getSingleQueryValue(value) {
  return typeof value === "string" ? value.trim() : "";
}

async function getAdminEnquiries(req, res) {
  const search = getSingleQueryValue(req.query.q);
  const status = getSingleQueryValue(req.query.status);
  const ageGroup = getSingleQueryValue(req.query.ageGroup);
  const programInterest = getSingleQueryValue(req.query.programInterest);
  const learningMode = getSingleQueryValue(req.query.learningMode);
  const pageValue = getSingleQueryValue(req.query.page) || "1";
  const page = Number(pageValue);

  if (
    search.length > 100 ||
    (status && !ENQUIRY_STATUSES.includes(status)) ||
    ageGroup.length > 100 ||
    programInterest.length > 150 ||
    learningMode.length > 100 ||
    !/^\d+$/.test(pageValue) ||
    !Number.isSafeInteger(page) ||
    page < 1
  ) {
    return res.status(400).json({ message: "Invalid enquiry search filters." });
  }

  const filter = {};
  if (status) filter.status = status;
  if (ageGroup) filter.ageGroup = ageGroup;
  if (programInterest) filter.programInterest = programInterest;
  if (learningMode) filter.learningMode = learningMode;
  if (search) {
    const searchPattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { fullName: searchPattern },
      { email: searchPattern },
      { whatsappPhone: searchPattern },
    ];
  }

  try {
    const [total, enquiries] = await Promise.all([
      Enquiry.countDocuments(filter),
      Enquiry.find(filter)
        .select(
          "_id fullName email whatsappPhone ageGroup programInterest learningMode createdAt status",
        )
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
    ]);

    return res.status(200).json({
      enquiries: enquiries.map((enquiry) => ({
        id: enquiry._id.toString(),
        fullName: enquiry.fullName,
        email: enquiry.email,
        whatsappPhone: enquiry.whatsappPhone,
        ageGroup: enquiry.ageGroup,
        programInterest: enquiry.programInterest,
        learningMode: enquiry.learningMode,
        submittedAt: enquiry.createdAt,
        status: enquiry.status,
      })),
      pagination: {
        page,
        pageSize: PAGE_SIZE,
        total,
        totalPages: Math.ceil(total / PAGE_SIZE),
      },
    });
  } catch {
    return res.status(500).json({ message: "Unable to load enquiries right now." });
  }
}

async function getAdminFollowUps(req, res) {
  const filterType = getSingleQueryValue(req.query.filter) || "all";
  const pageValue = getSingleQueryValue(req.query.page) || "1";
  const page = Number(pageValue);
  const startOfTodayValue = getSingleQueryValue(req.query.startOfToday);
  const startOfTomorrowValue = getSingleQueryValue(req.query.startOfTomorrow);
  const startOfToday = new Date(startOfTodayValue);
  const startOfTomorrow = new Date(startOfTomorrowValue);

  if (
    !FOLLOW_UP_FILTERS.includes(filterType) ||
    !/^\d+$/.test(pageValue) ||
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isFinite(startOfToday.getTime()) ||
    !Number.isFinite(startOfTomorrow.getTime()) ||
    startOfTomorrow <= startOfToday ||
    startOfToday.toISOString() !== startOfTodayValue ||
    startOfTomorrow.toISOString() !== startOfTomorrowValue
  ) {
    return res.status(400).json({ message: "Invalid follow-up filters." });
  }

  const dueTodayFilter = {
    followUpAt: { $gte: startOfToday, $lt: startOfTomorrow },
  };
  const overdueFilter = { followUpAt: { $lt: startOfToday } };
  const upcomingFilter = { followUpAt: { $gte: startOfTomorrow } };
  const recordFilter = {
    "due-today": dueTodayFilter,
    overdue: overdueFilter,
    upcoming: upcomingFilter,
    all: { followUpAt: { $ne: null } },
  }[filterType];

  try {
    const [dueToday, overdue, upcoming, awaitingContact, total, enquiries] =
      await Promise.all([
        Enquiry.countDocuments(dueTodayFilter),
        Enquiry.countDocuments(overdueFilter),
        Enquiry.countDocuments(upcomingFilter),
        Enquiry.countDocuments({ status: "new" }),
        Enquiry.countDocuments(recordFilter),
        Enquiry.find(recordFilter)
          .select("_id fullName whatsappPhone programInterest followUpAt status")
          .sort({ followUpAt: 1, _id: 1 })
          .skip((page - 1) * PAGE_SIZE)
          .limit(PAGE_SIZE)
          .lean(),
      ]);

    return res.status(200).json({
      summary: { dueToday, overdue, upcoming, awaitingContact },
      enquiries: enquiries.map((enquiry) => ({
        id: enquiry._id.toString(),
        fullName: enquiry.fullName,
        whatsappPhone: enquiry.whatsappPhone,
        programInterest: enquiry.programInterest,
        followUpAt: enquiry.followUpAt,
        status: enquiry.status,
      })),
      pagination: {
        page,
        pageSize: PAGE_SIZE,
        total,
        totalPages: Math.ceil(total / PAGE_SIZE),
      },
    });
  } catch {
    return res.status(500).json({ message: "Unable to load follow-ups right now." });
  }
}

async function getAdminEnquiryById(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid enquiry identifier." });
  }

  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .select(
        "_id fullName email whatsappPhone ageGroup programInterest learningMode goals createdAt status followUpAt adminNotes",
      )
      .lean();

    if (!enquiry) {
      return res.status(404).json({ message: "Enquiry not found." });
    }

    return res.status(200).json({
      enquiry: {
        id: enquiry._id.toString(),
        fullName: enquiry.fullName,
        email: enquiry.email,
        whatsappPhone: enquiry.whatsappPhone,
        ageGroup: enquiry.ageGroup,
        programInterest: enquiry.programInterest,
        learningMode: enquiry.learningMode,
        goals: enquiry.goals || "",
        submittedAt: enquiry.createdAt,
        status: enquiry.status,
        followUpAt: enquiry.followUpAt,
        adminNotes: enquiry.adminNotes || "",
      },
    });
  } catch {
    return res.status(500).json({ message: "Unable to load this enquiry right now." });
  }
}

async function updateAdminEnquiry(req, res) {
  const { id } = req.params;
  const body = req.body;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid enquiry identifier." });
  }
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    Object.keys(body).length === 0 ||
    Object.keys(body).some((field) => !ADMIN_UPDATE_FIELDS.includes(field))
  ) {
    return res.status(400).json({ message: "Only status, adminNotes, and followUpAt may be updated." });
  }
  if (
    Object.hasOwn(body, "status") &&
    (typeof body.status !== "string" || !ENQUIRY_STATUSES.includes(body.status))
  ) {
    return res.status(400).json({ message: "Choose a valid enquiry status." });
  }
  if (
    Object.hasOwn(body, "adminNotes") &&
    (typeof body.adminNotes !== "string" || body.adminNotes.length > 5000)
  ) {
    return res.status(400).json({ message: "Admin notes must be text no longer than 5000 characters." });
  }
  if (
    Object.hasOwn(body, "followUpAt") &&
    body.followUpAt !== null &&
    (typeof body.followUpAt !== "string" ||
      body.followUpAt.trim() === "" ||
      !Number.isFinite(Date.parse(body.followUpAt)))
  ) {
    return res.status(400).json({ message: "Follow-up date must be a valid date or null." });
  }

  try {
    const enquiry = await Enquiry.findById(id);
    if (!enquiry) {
      return res.status(404).json({ message: "Enquiry not found." });
    }

    if (Object.hasOwn(body, "status")) enquiry.status = body.status;
    if (Object.hasOwn(body, "adminNotes")) enquiry.adminNotes = body.adminNotes;
    if (Object.hasOwn(body, "followUpAt")) {
      enquiry.followUpAt =
        body.followUpAt === null ? null : new Date(body.followUpAt);
    }
    await enquiry.save();

    return res.status(200).json({
      message: "Enquiry changes saved successfully.",
      enquiry: {
        id: enquiry._id.toString(),
        fullName: enquiry.fullName,
        email: enquiry.email,
        whatsappPhone: enquiry.whatsappPhone,
        ageGroup: enquiry.ageGroup,
        programInterest: enquiry.programInterest,
        learningMode: enquiry.learningMode,
        goals: enquiry.goals || "",
        submittedAt: enquiry.createdAt,
        status: enquiry.status,
        followUpAt: enquiry.followUpAt,
        adminNotes: enquiry.adminNotes || "",
      },
    });
  } catch {
    return res.status(500).json({ message: "Unable to save enquiry changes right now." });
  }
}

module.exports = {
  getAdminEnquiries,
  getAdminFollowUps,
  getAdminEnquiryById,
  updateAdminEnquiry,
};
