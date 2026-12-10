const Enquiry = require("../models/Enquiry");

const requiredFields = [
  "fullName",
  "email",
  "whatsappPhone",
  "ageGroup",
  "programInterest",
  "learningMode",
];

async function createEnquiry(req, res) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ message: "A valid enquiry body is required." });
  }

  const invalidFields = requiredFields.filter(
    (field) => typeof body[field] !== "string" || body[field].trim() === "",
  );

  if (invalidFields.length > 0) {
    return res.status(400).json({
      message: "Required fields must be non-empty strings.",
      fields: invalidFields,
    });
  }

  if (body.goals !== undefined && typeof body.goals !== "string") {
    return res.status(400).json({
      message: "Goals must be a string.",
      fields: ["goals"],
    });
  }

  const enquiryData = Object.fromEntries(
    [...requiredFields, "goals"]
      .filter((field) => body[field] !== undefined)
      .map((field) => [field, body[field]]),
  );

  try {
    const enquiry = await Enquiry.create(enquiryData);

    return res.status(201).json({
      message: "Enquiry submitted successfully.",
      enquiry: {
        _id: enquiry._id,
        fullName: enquiry.fullName,
        email: enquiry.email,
        whatsappPhone: enquiry.whatsappPhone,
        ageGroup: enquiry.ageGroup,
        programInterest: enquiry.programInterest,
        learningMode: enquiry.learningMode,
        goals: enquiry.goals,
        createdAt: enquiry.createdAt,
      },
    });
  } catch {
    return res.status(500).json({
      message: "Unable to submit enquiry at this time.",
    });
  }
}

module.exports = { createEnquiry };
