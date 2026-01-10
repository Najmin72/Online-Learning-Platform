import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { toast } from "react-toastify";

const CourseQuizzes = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState({});

  useEffect(() => {
    fetchQuizzes();
  }, [courseId]);

  const fetchQuizzes = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/quizzes/course/${courseId}`);
      if (response.data.success) {
        setQuizzes(response.data.data);
        // Fetch attempts for each quiz
        response.data.data.forEach((quiz) => {
          fetchQuizAttempts(quiz._id);
        });
      }
    } catch (error) {
      console.error("Error fetching quizzes:", error);
      toast.error("Failed to load quizzes");
    } finally {
      setLoading(false);
    }
  };

  const fetchQuizAttempts = async (quizId) => {
    try {
      const response = await api.get(`/quizzes/${quizId}/my-attempts`);
      if (response.data.success) {
        setAttempts((prev) => ({
          ...prev,
          [quizId]: response.data.data,
        }));
      }
    } catch (error) {
      console.error("Error fetching attempts:", error);
    }
  };

  const startQuiz = (quizId) => {
    navigate(`/student/quiz/${quizId}`);
  };

  const getBestAttempt = (quizId) => {
    const quizAttempts = attempts[quizId] || [];
    if (quizAttempts.length === 0) return null;
    return quizAttempts.reduce((best, current) =>
      current.percentage > best.percentage ? current : best
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Course Quizzes</h1>
          <button
            onClick={() => navigate(-1)}
            className="text-blue-600 hover:text-blue-800"
          >
            ← Back to Course
          </button>
        </div>

        {loading ? (
          <div className="text-center py-10">Loading quizzes...</div>
        ) : quizzes.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">No quizzes available for this course yet</p>
          </div>
        ) : (
          <div className="grid gap-6">
            {quizzes.map((quiz) => {
              const bestAttempt = getBestAttempt(quiz._id);
              const quizAttempts = attempts[quiz._id] || [];

              return (
                <div
                  key={quiz._id}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                        {quiz.quizTitle}
                      </h3>
                      <p className="text-gray-600 mb-4">{quiz.quizDescription}</p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="bg-blue-50 p-3 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Questions</p>
                          <p className="text-lg font-semibold text-blue-900">
                            {quiz.questions?.length}
                          </p>
                        </div>
                        <div className="bg-purple-50 p-3 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Duration</p>
                          <p className="text-lg font-semibold text-purple-900">
                            {quiz.duration} min
                          </p>
                        </div>
                        <div className="bg-green-50 p-3 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Passing Score</p>
                          <p className="text-lg font-semibold text-green-900">
                            {quiz.passingScore}%
                          </p>
                        </div>
                        <div className="bg-orange-50 p-3 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Attempts</p>
                          <p className="text-lg font-semibold text-orange-900">
                            {quizAttempts.length}
                          </p>
                        </div>
                      </div>

                      {bestAttempt && (
                        <div className="bg-gray-50 p-4 rounded-lg mb-4">
                          <h4 className="font-semibold text-gray-700 mb-2">
                            Your Best Score:
                          </h4>
                          <div className="flex items-center gap-4">
                            <span className="text-2xl font-bold text-gray-900">
                              {bestAttempt.percentage.toFixed(1)}%
                            </span>
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                bestAttempt.passed
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {bestAttempt.passed ? "Passed" : "Failed"}
                            </span>
                            <span className="text-sm text-gray-500">
                              Score: {bestAttempt.score}/{bestAttempt.totalPoints}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="ml-6 flex flex-col gap-2">
                      <button
                        onClick={() => startQuiz(quiz._id)}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-semibold"
                      >
                        {quizAttempts.length > 0 ? "Retake Quiz" : "Start Quiz"}
                      </button>
                      {quizAttempts.length > 0 && (
                        <button
                          onClick={() => navigate(`/student/quiz-results/${quiz._id}`)}
                          className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700"
                        >
                          View Results
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseQuizzes;
