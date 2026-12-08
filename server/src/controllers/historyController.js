
const Attempt = require("../models/Attempt");

const getHistory = async (req, res) => {
  try {
    const attempts = await Attempt.find({
      userId: req.user._id,
      status: "submitted",
    })
      .select("_id startedAt submittedAt score totalQuestions correctCount wrongCount")
      .sort({ submittedAt: -1 });

    return res.json({
      success: true,
      attempts,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = { getHistory };
