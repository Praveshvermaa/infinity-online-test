
const Question = require("../models/Question");

const createQuestion = async (req, res) => {
  try {
    const { questionText, options, correctOption, explanation, isActive } = req.body;

    if (!questionText || questionText.trim().length < 5) {
      return res.status(400).json({ message: "Question must contain at least 5 characters" });
    }

    if (!Array.isArray(options) || options.length < 2 || options.length > 6) {
      return res.status(400).json({ message: "Provide 2–6 options" });
    }

    if (options.some(option => typeof option !== "string" || !option.trim())) {
      return res.status(400).json({ message: "Options cannot be empty" });
    }

    if (!Number.isInteger(correctOption) || correctOption < 0 || correctOption >= options.length) {
      return res.status(400).json({ message: "Invalid correct option" });
    }

    const question = await Question.create({
      questionText,
      options,
      correctOption,
      explanation,
      isActive,
    });

    res.status(201).json({
      success: true,
      question,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const listQuestions = async (req, res) => {
  try {
    const questions = await Question.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      questions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(
      req.params.questionId,
      req.body,
      { new: true, runValidators: true }
    );

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    if (
      question.correctOption < 0 ||
      question.correctOption >= question.options.length
    ) {
      return res.status(400).json({ message: "Invalid correct option" });
    }

    res.json({
      success: true,
      question,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.questionId);

    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    res.json({
      success: true,
      message: "Question deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createQuestion, listQuestions, updateQuestion, deleteQuestion };
