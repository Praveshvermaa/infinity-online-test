
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Clock, Play, RefreshCw } from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activeAttempt, setActiveAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchActiveAttempt = async () => {
      try {
        const { data } = await api.get("/attempts/active");
        setActiveAttempt(data.attempt);
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to load dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchActiveAttempt();
  }, []);

  const handleStartTest = async () => {
    try {
      setStarting(true);
      setError("");

      const { data } = await api.post("/attempts/start");

      navigate(`/test/${data.attempt._id}`);
    } catch (error) {
      // If another request already created an attempt, resume that attempt.
      const attemptId = error.response?.data?.attemptId;

      if (attemptId) {
        navigate(`/test/${attemptId}`);
        return;
      }

      setError(
        error.response?.data?.message || "Unable to start the test."
      );
    } finally {
      setStarting(false);
    }
  };

  const handleResume = () => {
    if (activeAttempt?._id) {
      navigate(`/test/${activeAttempt._id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-5xl items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-500">
            Welcome, {user?.name || "Student"}!
          </h1>
          <p className="mt-2 text-gray-500">
            Ready to test your knowledge?
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>
              {activeAttempt ? "Continue Your Test" : "Start Your Test"}
            </CardTitle>
            <CardDescription>
              {activeAttempt
                ? "You have an unfinished test. Continue where you left off."
                : "You will have 10 minutes to complete 10 multiple-choice questions."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="flex flex-wrap gap-6 text-sm text-gray-600">
              <span className="flex items-center gap-2">
                <BookOpen size={18} />
                10 Questions
              </span>

              <span className="flex items-center gap-2">
                <Clock size={18} />
                10 Minutes
              </span>
            </div>

            {activeAttempt && (
              <p className="text-sm text-gray-500">
                Started:{" "}
                {new Date(activeAttempt.startedAt).toLocaleString()}
              </p>
            )}

            <Button
              className="w-full sm:w-auto"
              onClick={activeAttempt ? handleResume : handleStartTest}
              disabled={starting}
            >
              {activeAttempt ? (
                <RefreshCw size={16} className="mr-2" />
              ) : (
                <Play size={16} className="mr-2" />
              )}

              {starting
                ? "Starting..."
                : activeAttempt
                  ? "Resume Test"
                  : "Start Test"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
};

export default Dashboard;
