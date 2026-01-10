import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { toast } from "react-toastify";

const QuizResult = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAttemptDetails();
  }, [attemptId]);

  const fetchAttemptDetails = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/quizzes/attempt/${attemptId}`);
      if (response.data.success) {
        setAttempt(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching attempt details:", error);
      toast.error("Failed to load quiz results");
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!attempt) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Result Header */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="text-center">
            <div
              className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${
                attempt.passed ? "bg-green-100" : "bg-red-100"
              }`}
            >
              {attempt.passed ? (
                <svg
                  className="w-12 h-12 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              ) : (
                <svg
                  className="w-12 h-12 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              )}
            </div>

            <h1
              className={`text-3xl font-bold mb-2 ${
                attempt.passed ? "text-green-600" : "text-red-600"
              }`}
            >
              {attempt.passed ? "Congratulations!" : "Keep Trying!"}
            </h1>
            <p className="text-gray-600 mb-6">
              {attempt.passed
                ? "You have passed the quiz!"
                : `You need ${attempt.quiz.passingScore}% to pass`}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Your Score</p>
                <p className="text-3xl font-bold text-blue-900">
                  {attempt.percentage.toFixed(1)}%
                </p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Points Earned</p>
                <p className="text-3xl font-bold text-purple-900">
                  {attempt.score}/{attempt.totalPoints}
                </p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Correct Answers</p>
                <p className="text-3xl font-bold text-green-900">
                  {attempt.answers.filter((a) => a.isCorrect).length}/
                  {attempt.answers.length}
                </p>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Time Taken</p>
                <p className="text-3xl font-bold text-orange-900">
                  {attempt.timeTaken} min
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quiz Details */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            {attempt.quiz.quizTitle}
          </h2>
          <p className="text-gray-600 mb-4">{attempt.quiz.quizDescription}</p>
          <div className="flex gap-4 text-sm text-gray-500">
            <span>Course: {attempt.course?.courseTitle}</span>
            <span>Duration: {attempt.quiz.duration} minutes</span>
            <span>Passing Score: {attempt.quiz.passingScore}%</span>
          </div>
        </div>

        {/* Question by Question Breakdown */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Answer Review</h2>
          <div className="space-y-6">
            {attempt.quiz.questions.map((question, index) => {
              const answer = attempt.answers.find(
                (a) => a.questionId.toString() === question._id.toString()
              );

              return (
                <div
                  key={question._id}
                  className={`border-2 rounded-lg p-4 ${
                    answer?.isCorrect ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
                  }`}
                >
                  <div className="flex items-start mb-3">
                    <span
                      className={`rounded-full w-8 h-8 flex items-center justify-center font-semibold mr-3 flex-shrink-0 ${
                        answer?.isCorrect
                          ? "bg-green-600 text-white"
                          : "bg-red-600 text-white"
                      }`}
                    >
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {question.questionText}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            answer?.isCorrect ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {answer?.isCorrect ? "✓ Correct" : "✗ Incorrect"}
                        </span>
                        <span className="text-sm text-gray-500">
                          ({answer?.pointsEarned || 0}/{question.points} points)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="ml-11 space-y-2">
                    {question.options.map((option, optionIndex) => {
                      const isSelected = answer?.selectedOption === optionIndex;
                      const isCorrect = option.isCorrect;

                      return (
                        <div
                          key={optionIndex}
                          className={`p-3 rounded-lg border-2 ${
                            isCorrect
                              ? "border-green-500 bg-green-100"
                              : isSelected
                              ? "border-red-500 bg-red-100"
                              : "border-gray-200 bg-white"
                          }`}
                        >
                          <div className="flex items-center">
                            {isCorrect && (
                              <span className="text-green-600 font-semibold mr-2">✓</span>
                            )}
                            {isSelected && !isCorrect && (
                              <span className="text-red-600 font-semibold mr-2">✗</span>
                            )}
                            <span
                              className={`${
                                isCorrect
                                  ? "font-semibold text-green-900"
                                  : isSelected
                                  ? "font-semibold text-red-900"
                                  : "text-gray-700"
                              }`}
                            >
                              {option.optionText}
                            </span>
                            {isCorrect && (
                              <span className="ml-auto text-xs text-green-600 font-semibold">
                                Correct Answer
                              </span>
                            )}
                            {isSelected && !isCorrect && (
                              <span className="ml-auto text-xs text-red-600 font-semibold">
                                Your Answer
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-center gap-4">
            <button
              onClick={() => navigate(`/student/course-quizzes/${attempt.course._id}`)}
              className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 font-semibold"
            >
              Back to Quizzes
            </button>
            <button
              onClick={() => navigate(`/student/quiz/${attempt.quiz._id}`)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-semibold"
            >
              Retake Quiz
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizResult;
