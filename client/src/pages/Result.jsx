
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Trophy,
  CheckCircle2,
  XCircle,
  Home,
  History,
  Clock,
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

const Result = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const { data } = await api.get(
          `/attempts/${attemptId}/result`
        );

        setResult(data.result);
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to load test result."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [attemptId]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${minutes} min ${remaining} sec`;
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="text-gray-500">Loading your result...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center">
        <XCircle className="mx-auto text-red-500" size={45} />

        <h1 className="mt-4 text-2xl font-bold">
          Result Unavailable
        </h1>

        <p className="mt-2 text-gray-500">
          {error || "We couldn't find your submitted test result."}
        </p>

        <Button
          className="mt-6"
          onClick={() => navigate("/dashboard")}
        >
          Back to Dashboard
        </Button>
      </main>
    );
  }

  const percentage = result.totalQuestions
    ? Math.round((result.score / result.totalQuestions) * 100)
    : 0;

  const timeTaken =
    result.submittedAt
      ? Math.max(
          0,
          Math.floor(
            (new Date(result.submittedAt).getTime() -
              new Date(result.startedAt || 0).getTime()) /
              1000
          )
        )
      : null;

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      {/* Result Summary */}
      <Card>
        <CardContent className="flex flex-col items-center py-10 text-center">
          <div className="rounded-full bg-indigo-50 p-5">
            <Trophy size={42} className="text-indigo-600" />
          </div>

          <h1 className="mt-5 text-3xl font-bold text-gray-900">
            Test Completed!
          </h1>

          <p className="mt-2 text-gray-500">
            Here is your performance summary.
          </p>

          <div className="mt-8">
            <p className="text-5xl font-bold text-indigo-600">
              {result.score}/{result.totalQuestions}
            </p>

            <p className="mt-2 text-lg font-semibold text-gray-700">
              {percentage}% Score
            </p>
          </div>

          <div className="mt-8 grid w-full max-w-lg grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-green-50 p-4">
              <CheckCircle2
                className="mx-auto text-green-600"
                size={24}
              />
              <p className="mt-2 text-2xl font-bold text-green-700">
                {result.correctCount}
              </p>
              <p className="text-sm text-green-700">Correct</p>
            </div>

            <div className="rounded-xl bg-red-50 p-4">
              <XCircle
                className="mx-auto text-red-600"
                size={24}
              />
              <p className="mt-2 text-2xl font-bold text-red-700">
                {result.wrongCount}
              </p>
              <p className="text-sm text-red-700">Incorrect / Unanswered</p>
            </div>

            <div className="col-span-2 rounded-xl bg-gray-50 p-4 sm:col-span-1">
              <Clock
                className="mx-auto text-gray-600"
                size={24}
              />
              <p className="mt-2 text-2xl font-bold text-gray-800">
                {timeTaken !== null ? formatTime(timeTaken) : "—"}
              </p>
              <p className="text-sm text-gray-600">Time Taken</p>
            </div>
          </div>

          <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <Button onClick={() => navigate("/dashboard")}>
              <Home size={16} className="mr-2" />
              Dashboard
            </Button>

            <Button
              variant="outline"
              onClick={() => navigate("/history")}
            >
              <History size={16} className="mr-2" />
              View History
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Answer Review */}
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold">
            Answer Review
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Review your answers and understand the correct ones.
          </p>
        </div>

        {result.questions.map((question, index) => {
          const isCorrect =
            question.selectedOption === question.correctOption;

          const isAnswered = question.selectedOption !== null;

          return (
            <Card key={question.questionId || index}>
              <CardHeader>
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <CardDescription>
                    Question {index + 1}
                  </CardDescription>

                  {isCorrect ? (
                    <span className="flex items-center gap-1 text-sm font-semibold text-green-600">
                      <CheckCircle2 size={16} />
                      Correct
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-sm font-semibold text-red-600">
                      <XCircle size={16} />
                      {isAnswered ? "Incorrect" : "Not Answered"}
                    </span>
                  )}
                </div>

                <CardTitle className="text-base leading-relaxed">
                  {question.questionText}
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-3">
                {question.options.map((option, optionIndex) => {
                  const isSelected =
                    question.selectedOption === optionIndex;

                  const isAnswer =
                    question.correctOption === optionIndex;

                  let optionStyle =
                    "border-gray-200 text-gray-700";

                  if (isAnswer) {
                    optionStyle =
                      "border-green-300 bg-green-50 text-green-800";
                  } else if (isSelected && !isCorrect) {
                    optionStyle =
                      "border-red-300 bg-red-50 text-red-800";
                  }

                  return (
                    <div
                      key={optionIndex}
                      className={`flex items-center gap-3 rounded-lg border p-3 text-sm ${optionStyle}`}
                    >
                      <span className="font-semibold">
                        {String.fromCharCode(65 + optionIndex)}.
                      </span>

                      <span className="flex-1">{option}</span>

                      {isAnswer && (
                        <CheckCircle2
                          size={18}
                          className="shrink-0 text-green-600"
                        />
                      )}

                      {isSelected && !isCorrect && (
                        <XCircle
                          size={18}
                          className="shrink-0 text-red-600"
                        />
                      )}
                    </div>
                  );
                })}

                {question.explanation && (
                  <div className="rounded-lg bg-indigo-50 p-4">
                    <p className="text-sm font-semibold text-indigo-800">
                      Explanation
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-indigo-700">
                      {question.explanation}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </section>
    </main>
  );
};

export default Result;
