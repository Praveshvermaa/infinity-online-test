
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
    const { questionId } = req.params;

    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        message: "Question not found",
      });
    }

    const {
      questionText,
      options,
      correctOption,
      explanation,
      isActive,
    } = req.body;

    // Validate the updated question text.
    const updatedText = questionText ?? question.questionText;

    if (
      typeof updatedText !== "string" ||
      updatedText.trim().length < 5
    ) {
      return res.status(400).json({
        message: "Question must contain at least 5 characters",
      });
    }

    // Validate the updated options.
    const updatedOptions = options ?? question.options;

    if (
      !Array.isArray(updatedOptions) ||
      updatedOptions.length < 2 ||
      updatedOptions.length > 6 ||
      updatedOptions.some(
        (option) => typeof option !== "string" || !option.trim()
      )
    ) {
      return res.status(400).json({
        message: "Provide 2–6 valid, non-empty options",
      });
    }

    // Validate the correct option against the final options array.
    const updatedCorrectOption =
      correctOption ?? question.correctOption;

    if (
      !Number.isInteger(updatedCorrectOption) ||
      updatedCorrectOption < 0 ||
      updatedCorrectOption >= updatedOptions.length
    ) {
      return res.status(400).json({
        message: "Invalid correct option",
      });
    }

    question.questionText = updatedText.trim();
    question.options = updatedOptions.map((option) => option.trim());
    question.correctOption = updatedCorrectOption;

    if (explanation !== undefined) {
      question.explanation = explanation;
    }

    if (isActive !== undefined) {
      question.isActive = isActive;
    }

    await question.save();

    return res.json({
      success: true,
      question,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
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
