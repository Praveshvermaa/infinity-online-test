const express = require("express");
const router = express.Router();

const {
  createQuestion,
  listQuestions,
  updateQuestion,
  deleteQuestion,
} = require("../controllers/questionController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

router.get("/", protect, adminOnly, listQuestions);
router.post("/", protect, adminOnly, createQuestion);
router.put("/:questionId", protect, adminOnly, updateQuestion);
router.delete("/:questionId", protect, adminOnly, deleteQuestion);

module.exports = router;