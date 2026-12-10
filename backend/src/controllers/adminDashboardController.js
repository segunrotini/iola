const Enquiry = require("../models/Enquiry");

async function getDashboardStats(req, res) {
  try {
    const statusCounts = await Enquiry.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const countsByStatus = new Map(
      statusCounts.map(({ _id, count }) => [_id, count]),
    );
    const total = statusCounts.reduce((sum, { count }) => sum + count, 0);

    return res.status(200).json({
      stats: {
        total,
        new: countsByStatus.get("new") || 0,
        contacted: countsByStatus.get("contacted") || 0,
        followUp: countsByStatus.get("follow-up") || 0,
        converted: countsByStatus.get("converted") || 0,
      },
    });
  } catch {
    return res
      .status(500)
      .json({ message: "Unable to load dashboard statistics." });
  }
}

module.exports = { getDashboardStats };
