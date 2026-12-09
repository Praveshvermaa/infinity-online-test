
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  History as HistoryIcon,
  Trophy,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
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

const History = () => {
  const navigate = useNavigate();

  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await api.get("/history");
        setAttempts(data.attempts || []);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Unable to load your test history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const formatTime = (startedAt, submittedAt) => {
    if (!startedAt || !submittedAt) return "—";

    const seconds = Math.max(
      0,
      Math.floor(
        (new Date(submittedAt).getTime() -
          new Date(startedAt).getTime()) /
          1000
      )
    );

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}m ${remainingSeconds}s`;
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="text-gray-500">Loading test history...</p>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <div>
        <div className="flex items-center gap-3">
          <HistoryIcon size={30} className="text-indigo-600" />
          <h1 className="text-3xl font-bold text-gray-900">
            Test History
          </h1>
        </div>

        <p className="mt-2 text-gray-500">
          Review your previous test attempts and performance.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {!error && attempts.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-center">
            <div className="rounded-full bg-indigo-50 p-5">
              <HistoryIcon size={36} className="text-indigo-600" />
            </div>

            <h2 className="mt-5 text-xl font-semibold">
              No test history yet
            </h2>

            <p className="mt-2 max-w-sm text-sm text-gray-500">
              Once you complete your first test, your results will appear here.
            </p>

            <Button
              className="mt-6"
              onClick={() => navigate("/dashboard")}
            >
              Start Your First Test
            </Button>
          </CardContent>
        </Card>
      )}

      {attempts.length > 0 && (
        <>
          {/* Summary */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="rounded-lg bg-indigo-50 p-3">
                  <Trophy className="text-indigo-600" size={23} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Total Tests</p>
                  <p className="text-2xl font-bold">{attempts.length}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="rounded-lg bg-green-50 p-3">
                  <CheckCircle2 className="text-green-600" size={23} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Average Score</p>
                  <p className="text-2xl font-bold">
                    {Math.round(
                      attempts.reduce(
                        (sum, attempt) =>
                          sum +
                          (attempt.totalQuestions
                            ? (attempt.score / attempt.totalQuestions) * 100
                            : 0),
                        0
                      ) / attempts.length
                    )}
                    %
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-4 p-5">
                <div className="rounded-lg bg-blue-50 p-3">
                  <Clock className="text-blue-600" size={23} />
                </div>
                <div>
                  <p className="text-sm text-gray-500">Questions Attempted</p>
                  <p className="text-2xl font-bold">
                    {attempts.reduce(
                      (sum, attempt) =>
                        sum + (attempt.correctCount || 0) +
                        (attempt.wrongCount || 0),
                      0
                    )}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Attempts */}
          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Previous Attempts</h2>

            {attempts.map((attempt, index) => {
              const percentage = attempt.totalQuestions
                ? Math.round(
                    (attempt.score / attempt.totalQuestions) * 100
                  )
                : 0;

              return (
                <Card key={attempt._id}>
                  <CardContent className="flex flex-col justify-between gap-5 p-5 md:flex-row md:items-center">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-semibold text-gray-900">
                          Test Attempt #{attempts.length - index}
                        </h3>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            percentage >= 70
                              ? "bg-green-100 text-green-700"
                              : percentage >= 40
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {percentage}%
                        </span>
                      </div>

                      <p className="text-sm text-gray-500">
                        Submitted:{" "}
                        {attempt.submittedAt
                          ? new Date(attempt.submittedAt).toLocaleString()
                          : "—"}
                      </p>

                      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Trophy size={15} />
                          Score: {attempt.score}/{attempt.totalQuestions}
                        </span>

                        <span className="flex items-center gap-1 text-green-600">
                          <CheckCircle2 size={15} />
                          {attempt.correctCount} Correct
                        </span>

                        <span className="flex items-center gap-1 text-red-600">
                          <XCircle size={15} />
                          {attempt.wrongCount} Incorrect
                        </span>

                        <span className="flex items-center gap-1">
                          <Clock size={15} />
                          {formatTime(
                            attempt.startedAt,
                            attempt.submittedAt
                          )}
                        </span>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      className="w-full md:w-auto"
                      onClick={() =>
                        navigate(`/result/${attempt._id}`)
                      }
                    >
                      <Eye size={16} className="mr-2" />
                      View Result
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </section>
        </>
      )}
    </main>
  );
};

export default History;
