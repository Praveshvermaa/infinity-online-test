const router = require("express").Router();
const {
  createQuestion,
  listQuestions,
  updateQuestion,
  deleteQuestion
} = require("../controllers/questionController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// Question bank is admin-only. Students receive questions only through attempt APIs.
router.use(protect, adminOnly);
router.get("/", listQuestions);
router.post("/", createQuestion);
router.patch("/:questionId", updateQuestion);
router.delete("/:questionId", deleteQuestion);

module.exports = router;
