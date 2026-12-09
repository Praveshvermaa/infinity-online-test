
import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  CheckCircle2,
} from "lucide-react";

import api from "../api/axios";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const initialForm = {
  questionText: "",
  options: ["", "", "", ""],
  correctOption: 0,
  explanation: "",
  isActive: true,
};

const AdminQuestions = () => {
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchQuestions = async () => {
    try {
      setError("");

      const { data } = await api.get("/questions");
      setQuestions(data.questions);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to load questions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleOptionChange = (index, value) => {
    setForm((previous) => ({
      ...previous,
      options: previous.options.map((option, i) =>
        i === index ? value : option
      ),
    }));
  };

  const addOption = () => {
    if (form.options.length >= 6) return;

    setForm((previous) => ({
      ...previous,
      options: [...previous.options, ""],
    }));
  };

  const removeOption = (index) => {
    if (form.options.length <= 2) return;

    setForm((previous) => {
      const updatedOptions = previous.options.filter(
        (_, i) => i !== index
      );

      let updatedCorrectOption = previous.correctOption;

      if (index === previous.correctOption) {
        updatedCorrectOption = 0;
      } else if (index < previous.correctOption) {
        updatedCorrectOption -= 1;
      }

      return {
        ...previous,
        options: updatedOptions,
        correctOption: updatedCorrectOption,
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (form.questionText.trim().length < 5) {
      setError("Question must contain at least 5 characters.");
      return;
    }

    if (
      form.options.some((option) => !option.trim())
    ) {
      setError("Please fill in all options.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        questionText: form.questionText.trim(),
        options: form.options.map((option) => option.trim()),
        correctOption: Number(form.correctOption),
        explanation: form.explanation.trim(),
        isActive: form.isActive,
      };

      if (editingId) {
        const { data } = await api.put(
          `/questions/${editingId}`,
          payload
        );

        setQuestions((previous) =>
          previous.map((question) =>
            question._id === editingId ? data.question : question
          )
        );

        setSuccess("Question updated successfully.");
      } else {
        const { data } = await api.post("/questions", payload);

        setQuestions((previous) => [
          data.question,
          ...previous,
        ]);

        setSuccess("Question added successfully.");
      }

      resetForm();
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to save question."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (question) => {
    setForm({
      questionText: question.questionText,
      options: [...question.options],
      correctOption: question.correctOption,
      explanation: question.explanation || "",
      isActive: question.isActive,
    });

    setEditingId(question._id);
    setError("");
    setSuccess("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (questionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this question?"
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/questions/${questionId}`);

      setQuestions((previous) =>
        previous.filter((question) => question._id !== questionId)
      );

      if (editingId === questionId) {
        resetForm();
      }

      setSuccess("Question deleted successfully.");
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to delete question."
      );
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-gray-500">Loading questions...</p>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Manage Questions
        </h1>
        <p className="mt-2 text-gray-500">
          Add, edit and delete test questions.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Question Form */}
      <Card>
        <CardHeader>
          <CardTitle>
            {editingId ? "Edit Question" : "Add New Question"}
          </CardTitle>
          <CardDescription>
            Enter the question, its options and select the correct answer.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Question
              </label>

              <textarea
                name="questionText"
                value={form.questionText}
                onChange={handleChange}
                placeholder="Enter your question..."
                rows={3}
                required
                className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">
                  Options
                </label>

                <span className="text-xs text-gray-500">
                  {form.options.length}/6 options
                </span>
              </div>

              {form.options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm font-semibold">
                    {String.fromCharCode(65 + index)}
                  </span>

                  <input
                    type="text"
                    value={option}
                    onChange={(event) =>
                      handleOptionChange(index, event.target.value)
                    }
                    placeholder={`Option ${index + 1}`}
                    required
                    className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />

                  {form.options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeOption(index)}
                      className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      title="Remove option"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>
              ))}

              {form.options.length < 6 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addOption}
                >
                  <Plus size={15} className="mr-2" />
                  Add Option
                </Button>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Correct Answer
              </label>

              <select
                value={form.correctOption}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    correctOption: Number(event.target.value),
                  }))
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                {form.options.map((option, index) => (
                  <option key={index} value={index}>
                    Option {String.fromCharCode(65 + index)}
                    {option.trim() ? ` - ${option}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Explanation (optional)
              </label>

              <textarea
                name="explanation"
                value={form.explanation}
                onChange={handleChange}
                placeholder="Explain why this answer is correct..."
                rows={2}
                className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="h-4 w-4 accent-indigo-600"
              />
              Active question (eligible for tests)
            </label>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving}>
                {editingId ? (
                  <Save size={16} className="mr-2" />
                ) : (
                  <Plus size={16} className="mr-2" />
                )}

                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Question"
                    : "Add Question"}
              </Button>

              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Existing Questions */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              Existing Questions
            </h2>
            <p className="text-sm text-gray-500">
              {questions.length} questions in the database
            </p>
          </div>
        </div>

        {questions.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-gray-500">
              No questions added yet.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {questions.map((question, questionIndex) => (
              <Card key={question._id}>
                <CardContent className="space-y-4 pt-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row">
                    <div className="flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-gray-500">
                          QUESTION {questionIndex + 1}
                        </span>

                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${
                            question.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {question.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <h3 className="font-semibold text-gray-900">
                        {question.questionText}
                      </h3>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(question)}
                      >
                        <Pencil size={14} className="mr-1" />
                        Edit
                      </Button>

                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(question._id)}
                      >
                        <Trash2 size={14} className="mr-1" />
                        Delete
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {question.options.map((option, index) => {
                      const isCorrect = index === question.correctOption;

                      return (
                        <div
                          key={index}
                          className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${
                            isCorrect
                              ? "border-green-200 bg-green-50 text-green-800"
                              : "border-gray-200 text-gray-600"
                          }`}
                        >
                          <span className="font-semibold">
                            {String.fromCharCode(65 + index)}.
                          </span>

                          <span>{option}</span>

                          {isCorrect && (
                            <CheckCircle2
                              size={16}
                              className="ml-auto shrink-0 text-green-600"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {question.explanation && (
                    <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
                      <strong>Explanation:</strong>{" "}
                      {question.explanation}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default AdminQuestions;
