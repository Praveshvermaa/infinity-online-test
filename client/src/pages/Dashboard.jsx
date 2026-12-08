
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Clock,
  History,
  Play,
  RefreshCw,
  Trophy,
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
import { Badge } from "@/components/ui/badge";

const Dashboard = () => {
  const navigate = useNavigate();

  const [activeAttempts, setActiveAttempts] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setError("");

      const [activeResponse, historyResponse] = await Promise.all([
        api.get("/attempts/active"),
        api.get("/history"),
      ]);

      setActiveAttempts(activeResponse.data.attempts);
      setHistory(historyResponse.data.attempts);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleStartTest = async () => {
    try {
      setStarting(true);
      setError("");

      const { data } = await api.post("/attempts/start");

      navigate(`/test/${data.attempt._id}`);
    } catch (error) {
      setError(
        error.response?.data?.message || "Unable to start the test."
      );
    } finally {
      setStarting(false);
    }
  };

  const handleResume = (attemptId) => {
    navigate(`/test/${attemptId}`);
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Student Dashboard
        </h1>
        <p className="mt-2 text-gray-500">
          Manage your tests and track your performance.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">
              Completed Tests
            </CardTitle>
            <History className="text-gray-400" size={20} />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{history.length}</p>
            <p className="mt-1 text-sm text-gray-500">
              Total submitted attempts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">
              Active Tests
            </CardTitle>
            <Clock className="text-gray-400" size={20} />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{activeAttempts.length}</p>
            <p className="mt-1 text-sm text-gray-500">
              Tests waiting to be completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium">
              Average Score
            </CardTitle>
            <Trophy className="text-gray-400" size={20} />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {history.length
                ? `${Math.round(
                    history.reduce(
                      (sum, attempt) =>
                        sum +
                        (attempt.totalQuestions
                          ? (attempt.score / attempt.totalQuestions) * 100
                          : 0),
                      0
                    ) / history.length
                  )}%`
                : "—"}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Across completed tests
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Start a New Test</CardTitle>
          <CardDescription>
            Test your knowledge with 10 multiple-choice questions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-5 text-sm text-gray-600">
              <span className="flex items-center gap-2">
                <BookOpen size={17} />
                10 Questions
              </span>
              <span className="flex items-center gap-2">
                <Clock size={17} />
                10 Minutes
              </span>
            </div>

            <Button onClick={handleStartTest} disabled={starting}>
              <Play size={16} className="mr-2" />
              {starting ? "Starting..." : "Start Test"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Unfinished Tests</h2>
          <p className="text-sm text-gray-500">
            Continue an attempt you haven't submitted yet.
          </p>
        </div>

        {activeAttempts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-gray-500">
              No unfinished tests.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {activeAttempts.map((attempt) => (
              <Card key={attempt._id}>
                <CardContent className="flex items-center justify-between gap-3 pt-6">
                  <div>
                    <Badge variant="secondary">In progress</Badge>
                    <p className="mt-3 font-medium">
                      Test attempt
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      Started:{" "}
                      {new Date(attempt.startedAt).toLocaleString()}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => handleResume(attempt._id)}
                  >
                    <RefreshCw size={15} className="mr-2" />
                    Resume
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Recent Test History</h2>
            <p className="text-sm text-gray-500">
              Your latest submitted attempts.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => navigate("/history")}
          >
            View All
          </Button>
        </div>

        {history.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-gray-500">
              You haven't completed any tests yet.
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="divide-y pt-2">
              {history.slice(0, 5).map((attempt) => (
                <div
                  key={attempt.attemptId || attempt._id}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div>
                    <p className="font-medium">Test attempt</p>
                    <p className="mt-1 text-sm text-gray-500">
                      {new Date(attempt.submittedAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold">
                      {attempt.score}/{attempt.totalQuestions}
                    </p>
                    <p className="text-sm text-gray-500">
                      {Math.round(
                        (attempt.score / attempt.totalQuestions) * 100
                      )}%
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </section>
    </main>
  );
};

export default Dashboard;
