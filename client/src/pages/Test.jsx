
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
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

const Test = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [attempt, setAttempt] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submissionStarted = useRef(false);

  // Load the existing attempt.
  useEffect(() => {
    let cancelled = false;

    const fetchAttempt = async () => {
      try {
        const { data } = await api.get(`/attempts/${attemptId}`);

        if (!cancelled) {
          setAttempt(data.attempt);
        }
      } catch (error) {
        if (cancelled) return;

        if (error.response?.status === 409) {
          navigate(`/result/${attemptId}`, { replace: true });
          return;
        }

        setError(
          error.response?.data?.message || "Unable to load your test."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAttempt();

    return () => {
      cancelled = true;
    };
  }, [attemptId, navigate]);

  // Submit the test.
  const submitTest = useCallback(async () => {
    if (submissionStarted.current) return;

    submissionStarted.current = true;
    setSubmitting(true);
    setError("");

    try {
      await api.post(`/attempts/${attemptId}/submit`);

      navigate(`/result/${attemptId}`, { replace: true });
    } catch (error) {
      if (error.response?.status === 409) {
        navigate(`/result/${attemptId}`, { replace: true });
        return;
      }

      setError(
        error.response?.data?.message || "Unable to submit your test."
      );

      submissionStarted.current = false;
      setSubmitting(false);
    }
  }, [attemptId, navigate]);

  // Countdown based on the server's expiry time.
  useEffect(() => {
    if (!attempt?.expiresAt) return;

    const updateTimer = () => {
      const seconds = Math.max(
        0,
        Math.ceil((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000)
      );

      setRemainingSeconds(seconds);

      if (seconds === 0) {
        submitTest();
      }
    };

    updateTimer();

    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [attempt?.expiresAt, submitTest]);

  // Save the selected answer.
  const handleSelectOption = async (selectedOption) => {
    if (saving || submitting || !attempt) return;

    const currentQuestion = attempt.questions[currentIndex];
    const previousOption = currentQuestion.selectedOption;

    setError("");
    setSaving(true);

    // Update the UI immediately.
    setAttempt((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) =>
        index === currentIndex
          ? { ...question, selectedOption }
          : question
      ),
    }));

    try {
      await api.put(`/attempts/${attemptId}/responses`, {
        questionId: currentQuestion._id,
        selectedOption,
      });
    } catch (error) {
      // Restore the previous answer if saving fails.
      setAttempt((previous) => ({
        ...previous,
        questions: previous.questions.map((question, index) =>
          index === currentIndex
            ? { ...question, selectedOption: previousOption }
            : question
        ),
      }));

      setError(
        error.response?.data?.message || "Unable to save your answer."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = () => {
    if (saving || submitting) return;

    const confirmed = window.confirm(
      "Are you sure you want to submit your test?"
    );

    if (confirmed) {
      submitTest();
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remaining
    ).padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="text-gray-500">Loading your test...</p>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-red-600">{error || "Test could not be loaded."}</p>
        <Button className="mt-4" onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  const questions = attempt.questions;
  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter(
    (question) => question.selectedOption !== null
  ).length;

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-blue-700">
            Online Test
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Answer all questions before the time runs out.
          </p>
        </div>

        <div
          className={`flex items-center gap-2 rounded-lg border px-4 py-3 font-semibold ${remainingSeconds <= 60
              ? "border-red-200 bg-red-50 text-red-600"
              : "border-indigo-200 bg-indigo-50 text-indigo-700"
            }`}
        >
          <Clock size={19} />
          <span className="text-lg tabular-nums">
            {formatTime(remainingSeconds)}
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        {/* Question section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardDescription>
                Question {currentIndex + 1} of {questions.length}
              </CardDescription>

              <span className="text-sm text-gray-500">
                {answeredCount}/{questions.length} answered
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all"
                style={{
                  width: `${(answeredCount / questions.length) * 100}%`,
                }}
              />
            </div>

            <CardTitle className="pt-4 text-lg leading-relaxed">
              {currentQuestion.questionText}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            {currentQuestion.options.map((option, index) => {
              const isSelected = currentQuestion.selectedOption === index;

              return (
                <button
                  key={index}
                  type="button"
                  disabled={saving || submitting}
                  onClick={() => handleSelectOption(index)}
                  className={`flex w-full items-center gap-3 rounded-lg border p-4 text-left transition ${isSelected
                      ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                      : "border-gray-200 hover:border-indigo-300 hover:bg-gray-50"
                    } disabled:cursor-not-allowed disabled:opacity-70`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${isSelected
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-gray-300 text-gray-600"
                      }`}
                  >
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span className="text-sm font-medium">{option}</span>
                </button>
              );
            })}

            {saving && (
              <p className="text-xs text-gray-500">Saving your answer...</p>
            )}

            {/* Previous and Next */}
            <div className="flex items-center justify-between border-t pt-5">
              <Button
                variant="outline"
                disabled={currentIndex === 0 || saving || submitting}
                onClick={() => setCurrentIndex((index) => index - 1)}
              >
                <ChevronLeft size={17} className="mr-1" />
                Previous
              </Button>

              {currentIndex < questions.length - 1 ? (
                <Button
                  disabled={saving || submitting}
                  onClick={() => setCurrentIndex((index) => index + 1)}
                >
                  Next
                  <ChevronRight size={17} className="ml-1" />
                </Button>
              ) : (
                <Button
                  disabled={saving || submitting}
                  onClick={handleSubmit}
                >
                  <Flag size={16} className="mr-2" />
                  Submit Test
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Question palette */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">Question Palette</CardTitle>
            <CardDescription>
              Select a question to navigate.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid grid-cols-5 gap-2">
              {questions.map((question, index) => {
                const isAnswered = question.selectedOption !== null;
                const isCurrent = currentIndex === index;

                return (
                  <button
                    key={question._id}
                    type="button"
                    disabled={saving || submitting}
                    onClick={() => setCurrentIndex(index)}
                    className={`flex h-10 items-center justify-center rounded-lg border text-sm font-semibold transition ${isCurrent
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : isAnswered
                          ? "border-green-200 bg-green-50 text-green-700"
                          : "border-gray-200 bg-white text-gray-600 hover:border-indigo-300"
                      }`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm bg-indigo-600" />
                Current question
              </div>

              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm border border-green-300 bg-green-50" />
                Answered
              </div>

              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-sm border border-gray-300 bg-white" />
                Not answered
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-sm font-medium">
                {answeredCount} of {questions.length} answered
              </p>

              <Button
                className="mt-3 w-full"
                variant="destructive"
                disabled={saving || submitting}
                onClick={handleSubmit}
              >
                <CheckCircle2 size={16} className="mr-2" />
                {submitting ? "Submitting..." : "Submit Test"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
};

export default Test;
