const router = require("express").Router();
const {
  startAttempt,
  getAttempt,
  saveResponse,
  submitAttempt,
  getAttemptResult,
} = require("../controllers/attemptController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);
router.post("/start", startAttempt); 
router.get("/active", getAttempt);
router.put("/:attemptId/responses", saveResponse);
router.post("/:attemptId/submit", submitAttempt);
router.get("/:attemptId/result", getAttemptResult);

module.exports = router;
