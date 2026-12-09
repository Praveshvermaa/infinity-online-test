const router = require("express").Router();
const {
 startAttempt,
  getAttempt,
  getActiveAttempt,
  saveResponse,
  submitAttempt,
  getAttemptResult,
} = require("../controllers/attemptController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.use(protect);

router.post("/start", startAttempt);
router.get("/active", getActiveAttempt);

router.put("/:attemptId/responses", saveResponse);
router.post("/:attemptId/submit", submitAttempt);
router.get("/:attemptId/result", getAttemptResult);
router.get("/:attemptId", getAttempt);

module.exports = router;
