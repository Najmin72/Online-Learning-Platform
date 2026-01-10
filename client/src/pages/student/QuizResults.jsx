import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { toast } from "react-toastify";

const QuizResults = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [attempts, setAttempts] = useState([]);
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizDetails();
    fetchAttempts();
  }, [quizId]);

  const fetchQuizDetails = async () => {
    try {
      const response = await api.get(`/quizzes/${quizId}`);
      if (response.data.success) {
        setQuiz(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching quiz details:", error);
    }
  };

  const fetchAttempts = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/quizzes/${quizId}/my-attempts`);
      if (response.data.success) {
        setAttempts(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching attempts:", error);
      toast.error("Failed to load quiz attempts");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  const viewAttemptDetails = (attemptId) => {
    navigate(`/student/quiz-result/${attemptId}`);
  };

  const getBestAttempt = () => {
    if (attempts.length === 0) return null;
    return attempts.reduce((best, current) =>
      current.percentage > best.percentage ? current : best
    );
  };

  const bestAttempt = getBestAttempt();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 text-blue-600 hover:text-blue-800 flex items-center"
        >
          ← Back
        </button>

        {quiz && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{quiz.quizTitle}</h1>
            <p className="text-gray-600 mb-4">{quiz.quizDescription}</p>
            <div className="flex gap-6 text-sm text-gray-500">
              <span>Questions: {quiz.questions?.length}</span>
              <span>Duration: {quiz.duration} min</span>
              <span>Passing Score: {quiz.passingScore}%</span>
            </div>
          </div>
        )}

        {/* Statistics */}
        {attempts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="text-sm font-medium text-gray-500 mb-1">Total Attempts</h3>
              <p className="text-3xl font-bold text-gray-900">{attempts.length}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="text-sm font-medium text-gray-500 mb-1">Best Score</h3>
              <p className="text-3xl font-bold text-blue-600">
                {bestAttempt?.percentage.toFixed(1)}%
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="text-sm font-medium text-gray-500 mb-1">Passed Attempts</h3>
              <p className="text-3xl font-bold text-green-600">
                {attempts.filter((a) => a.passed).length}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="text-sm font-medium text-gray-500 mb-1">Average Score</h3>
              <p className="text-3xl font-bold text-purple-600">
                {(
                  attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length
                ).toFixed(1)}
                %
              </p>
            </div>
          </div>
        )}

        {/* Attempts List */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Your Attempts</h2>
          </div>

          {loading ? (
            <div className="p-8 text-center">Loading...</div>
          ) : attempts.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500 mb-4">You haven't attempted this quiz yet</p>
              <button
                onClick={() => navigate(`/student/quiz/${quizId}`)}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                Take Quiz
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Attempt
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Percentage
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Time Taken
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {attempts.map((attempt, index) => (
                    <tr key={attempt._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-gray-900">
                          #{attempts.length - index}
                        </span>
                        {attempt._id === bestAttempt?._id && (
                          <span className="ml-2 px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                            Best
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {attempt.score} / {attempt.totalPoints}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-gray-900">
                          {attempt.percentage.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            attempt.passed
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {attempt.passed ? "Passed" : "Failed"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {attempt.timeTaken} min
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(attempt.submittedAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => viewAttemptDetails(attempt._id)}
                          className="text-blue-600 hover:text-blue-900 font-medium"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Retake Quiz Button */}
        {attempts.length > 0 && (
          <div className="mt-6 text-center">
            <button
              onClick={() => navigate(`/student/quiz/${quizId}`)}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold"
            >
              Retake Quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizResults;
