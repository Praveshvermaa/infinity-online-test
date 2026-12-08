const router = require("express").Router();
const { getHistory } = require("../controllers/historyController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);
router.get("/", getHistory);

module.exports = router;
