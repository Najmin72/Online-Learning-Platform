import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { toast } from "react-toastify";

const QuizAttempts = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [attempts, setAttempts] = useState([]);
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizAttempts();
    fetchQuizDetails();
  }, [quizId]);

  const fetchQuizDetails = async () => {
    try {
      const response = await api.get(`/quizzes/${quizId}`);
      if (response.data.success) {
        setQuiz(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching quiz details:", error);
      toast.error("Failed to load quiz details");
    }
  };

  const fetchQuizAttempts = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/quizzes/${quizId}/attempts`);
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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate("/educator/manage-quizzes")}
          className="mb-4 text-blue-600 hover:text-blue-800 flex items-center"
        >
          ← Back to Quizzes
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

        <h2 className="text-2xl font-bold mb-4">Student Attempts</h2>

        {loading ? (
          <div className="text-center py-10">Loading...</div>
        ) : attempts.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500">No attempts yet</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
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
                    Submitted At
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {attempts.map((attempt) => (
                  <tr key={attempt._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {attempt.student?.name}
                      </div>
                      <div className="text-sm text-gray-500">{attempt.student?.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {attempt.score} / {attempt.totalPoints}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {attempt.percentage.toFixed(1)}%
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Statistics */}
        {attempts.length > 0 && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="text-sm font-medium text-gray-500">Total Attempts</h3>
              <p className="text-2xl font-bold text-gray-900">{attempts.length}</p>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="text-sm font-medium text-gray-500">Passed</h3>
              <p className="text-2xl font-bold text-green-600">
                {attempts.filter((a) => a.passed).length}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="text-sm font-medium text-gray-500">Failed</h3>
              <p className="text-2xl font-bold text-red-600">
                {attempts.filter((a) => !a.passed).length}
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="text-sm font-medium text-gray-500">Average Score</h3>
              <p className="text-2xl font-bold text-blue-600">
                {(
                  attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length
                ).toFixed(1)}
                %
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizAttempts;
