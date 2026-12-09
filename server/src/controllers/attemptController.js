
const mongoose = require("mongoose");
const Question = require("../models/Question");
const Attempt = require("../models/Attempt");

const TEST_DURATION = 10 * 60 * 1000;
const QUESTION_COUNT = 10;

// Finalize an attempt and calculate its result.
const finalizeAttempt = async (attemptId, userId) => {
  const attempt = await Attempt.findOneAndUpdate(
    {
      _id: attemptId,
      userId,
      status: "in_progress",
    },
    {
      $set: {
        status: "submitted",
        submittedAt: new Date(),
      },
    },
    { new: true }
  );

  if (!attempt) return null;

  const correctCount = attempt.questions.filter(
    (question) => question.selectedOption === question.correctOption
  ).length;

  attempt.correctCount = correctCount;
  attempt.score = correctCount;
  attempt.wrongCount = attempt.totalQuestions - correctCount;

  await attempt.save();

  return attempt;
};


// Create a new attempt
const startAttempt = async (req, res) => {
  try {
    const existingAttempt = await Attempt.findOne({
      userId: req.user._id,
      status: "in_progress",
    });

    if (existingAttempt) {
      if (existingAttempt.expiresAt <= new Date()) {
        await finalizeAttempt(existingAttempt._id, req.user._id);
      } else {
        return res.status(409).json({
          success: false,
          message: "You already have an active test. Resume it instead.",
          attemptId: existingAttempt._id,
        });
      }
    }

    const questions = await Question.aggregate([
      { $match: { isActive: true } },
      { $sample: { size: QUESTION_COUNT } },
    ]);

    if (questions.length < QUESTION_COUNT) {
      return res.status(400).json({
        message: "At least 10 active questions are required.",
      });
    }

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + TEST_DURATION);

    const attemptQuestions = questions.map((question) => ({
      questionId: question._id,
      questionText: question.questionText,
      options: question.options,
      correctOption: question.correctOption,
      explanation: question.explanation || "",
      selectedOption: null,
      answeredAt: null,
    }));

    const attempt = await Attempt.create({
      userId: req.user._id,
      questions: attemptQuestions,
      startedAt,
      expiresAt,
      totalQuestions: QUESTION_COUNT,
    });

    return res.status(201).json({
      success: true,
      attempt: {
        _id: attempt._id,
        questions: attempt.questions.map((question) => ({
          _id: question.questionId,
          questionText: question.questionText,
          options: question.options,
        })),
        startedAt: attempt.startedAt,
        expiresAt: attempt.expiresAt,
        status: attempt.status,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


// Get an existing attempt by ID (resume test)
const getAttempt = async (req, res) => {
  try {
    const { attemptId } = req.params;

    if (!mongoose.isValidObjectId(attemptId)) {
      return res.status(400).json({ message: "Invalid attempt ID" });
    }

    const attempt = await Attempt.findOne({
      _id: attemptId,
      userId: req.user._id,
    });

    if (!attempt) {
      return res.status(404).json({ message: "Attempt not found" });
    }

    if (attempt.status === "submitted") {
      return res.status(409).json({
        message: "This attempt has already been submitted.",
      });
    }

    if (attempt.expiresAt <= new Date()) {
      await finalizeAttempt(attempt._id, req.user._id);

      return res.status(409).json({
        message: "Your test time has expired. Your attempt has been submitted.",
      });
    }

    return res.json({
      success: true,
      attempt: {
        _id: attempt._id,
        questions: attempt.questions.map((question) => ({
          _id: question.questionId,
          questionText: question.questionText,
          options: question.options,
          selectedOption: question.selectedOption,
        })),
        startedAt: attempt.startedAt,
        expiresAt: attempt.expiresAt,
        status: attempt.status,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


// Save or update an answer
const saveResponse = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const { questionId, selectedOption } = req.body;

    if (
      !mongoose.isValidObjectId(attemptId) ||
      !mongoose.isValidObjectId(questionId)
    ) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    if (!Number.isInteger(selectedOption) || selectedOption < 0) {
      return res.status(400).json({ message: "Invalid selected option" });
    }

    const attempt = await Attempt.findOne({
      _id: attemptId,
      userId: req.user._id,
      status: "in_progress",
      expiresAt: { $gt: new Date() },
    });

    if (!attempt) {
      return res.status(409).json({
        message: "Attempt not found, submitted, or expired.",
      });
    }

    const question = attempt.questions.find(
      (q) => q.questionId.toString() === questionId
    );

    if (!question) {
      return res.status(404).json({
        message: "Question not found in this attempt.",
      });
    }

    if (selectedOption >= question.options.length) {
      return res.status(400).json({
        message: "Selected option is invalid.",
      });
    }

    const updatedAttempt = await Attempt.findOneAndUpdate(
      {
        _id: attemptId,
        userId: req.user._id,
        status: "in_progress",
        expiresAt: { $gt: new Date() },
        "questions.questionId": questionId,
      },
      {
        $set: {
          "questions.$.selectedOption": selectedOption,
          "questions.$.answeredAt": new Date(),
        },
      },
      { new: true }
    );

    if (!updatedAttempt) {
      return res.status(409).json({
        message: "Attempt has expired or has already been submitted.",
      });
    }

    return res.json({
      success: true,
      message: "Answer saved successfully.",
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


// Submit an attempt
const submitAttempt = async (req, res) => {
  try {
    const { attemptId } = req.params;

    if (!mongoose.isValidObjectId(attemptId)) {
      return res.status(400).json({ message: "Invalid attempt ID" });
    }

    const attempt = await finalizeAttempt(attemptId, req.user._id);

    if (!attempt) {
      return res.status(409).json({
        message: "Attempt not found or already submitted.",
      });
    }

    return res.json({
      success: true,
      message: "Test submitted successfully.",
      result: {
        score: attempt.score,
        totalQuestions: attempt.totalQuestions,
        correctCount: attempt.correctCount,
        wrongCount: attempt.wrongCount,
        questions: attempt.questions.map((q) => ({
          questionId: q.questionId,
          questionText: q.questionText,
          options: q.options,
          selectedOption: q.selectedOption,
          correctOption: q.correctOption,
          explanation: q.explanation,
        })),
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


// Get submitted result
const getAttemptResult = async (req, res) => {
  try {
    const { attemptId } = req.params;

    if (!mongoose.isValidObjectId(attemptId)) {
      return res.status(400).json({ message: "Invalid attempt ID" });
    }

    const attempt = await Attempt.findOne({
      _id: attemptId,
      userId: req.user._id,
      status: "submitted",
    });

    if (!attempt) {
      return res.status(404).json({
        message: "Submitted result not found.",
      });
    }

    return res.json({
      success: true,
      result: {
        score: attempt.score,
        totalQuestions: attempt.totalQuestions,
        correctCount: attempt.correctCount,
        wrongCount: attempt.wrongCount,
        submittedAt: attempt.submittedAt,
        questions: attempt.questions.map((q) => ({
          questionId: q.questionId,
          questionText: q.questionText,
          options: q.options,
          selectedOption: q.selectedOption,
          correctOption: q.correctOption,
          explanation: q.explanation,
        })),
        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


// Check whether the student has an active attempt
const getActiveAttempt = async (req, res) => {
  try {
    const attempt = await Attempt.findOne({
      userId: req.user._id,
      status: "in_progress",
    });

    if (!attempt) {
      return res.json({
        success: true,
        attempt: null,
      });
    }

    if (attempt.expiresAt <= new Date()) {
      await finalizeAttempt(attempt._id, req.user._id);

      return res.json({
        success: true,
        attempt: null,
      });
    }

    return res.json({
      success: true,
      attempt: {
        _id: attempt._id,
        startedAt: attempt.startedAt,
        expiresAt: attempt.expiresAt,
        totalQuestions: attempt.totalQuestions,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};


module.exports = {
  startAttempt,
  getAttempt,
  getActiveAttempt,
  saveResponse,
  submitAttempt,
  getAttemptResult,
};
