import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { toast } from "react-toastify";

const TakeQuiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [quizStartTime, setQuizStartTime] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [timeRemaining]);

  const fetchQuiz = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/quizzes/${quizId}`);
      if (response.data.success) {
        setQuiz(response.data.data);
        setTimeRemaining(response.data.data.duration * 60); // Convert to seconds
        setQuizStartTime(Date.now());
      }
    } catch (error) {
      console.error("Error fetching quiz:", error);
      toast.error("Failed to load quiz");
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, optionIndex) => {
    setAnswers({
      ...answers,
      [questionId]: optionIndex,
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleAutoSubmit = () => {
    toast.warning("Time's up! Submitting quiz automatically...");
    submitQuiz();
  };

  const submitQuiz = async () => {
    if (submitting) return;

    const unanswered = quiz.questions.length - Object.keys(answers).length;
    if (unanswered > 0) {
      if (
        !window.confirm(
          `You have ${unanswered} unanswered question(s). Do you want to submit anyway?`
        )
      ) {
        return;
      }
    }

    try {
      setSubmitting(true);
      const timeTaken = Math.round((Date.now() - quizStartTime) / 1000 / 60); // in minutes

      const formattedAnswers = Object.keys(answers).map((questionId) => ({
        questionId,
        selectedOption: answers[questionId],
      }));

      const response = await api.post("/quizzes/submit", {
        quizId: quiz._id,
        answers: formattedAnswers,
        timeTaken,
      });

      if (response.data.success) {
        toast.success(response.data.message);
        navigate(`/student/quiz-result/${response.data.data.attemptId}`);
      }
    } catch (error) {
      console.error("Error submitting quiz:", error);
      toast.error(error.response?.data?.message || "Failed to submit quiz");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!quiz) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6 sticky top-0 z-10">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{quiz.quizTitle}</h1>
              <p className="text-gray-600 mt-1">{quiz.quizDescription}</p>
            </div>
            <div className="text-right">
              <div
                className={`text-3xl font-bold ${
                  timeRemaining < 60 ? "text-red-600" : "text-blue-600"
                }`}
              >
                {formatTime(timeRemaining)}
              </div>
              <p className="text-sm text-gray-500">Time Remaining</p>
            </div>
          </div>

          <div className="mt-4 flex gap-4 text-sm text-gray-600">
            <span>Questions: {quiz.questions.length}</span>
            <span>Answered: {Object.keys(answers).length}</span>
            <span>Passing Score: {quiz.passingScore}%</span>
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-6">
          {quiz.questions.map((question, index) => (
            <div key={question._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-start mb-4">
                <span className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center font-semibold mr-3 flex-shrink-0">
                  {index + 1}
                </span>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {question.questionText}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {question.points} {question.points === 1 ? "point" : "points"}
                  </p>
                </div>
              </div>

              <div className="ml-11 space-y-3">
                {question.options.map((option, optionIndex) => (
                  <label
                    key={optionIndex}
                    className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition ${
                      answers[question._id] === optionIndex
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${question._id}`}
                      value={optionIndex}
                      checked={answers[question._id] === optionIndex}
                      onChange={() => handleAnswerChange(question._id, optionIndex)}
                      className="w-5 h-5 text-blue-600"
                    />
                    <span className="ml-3 text-gray-900">{option.optionText}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Submit Button */}
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-700">
                {Object.keys(answers).length} of {quiz.questions.length} questions
                answered
              </p>
              {Object.keys(answers).length < quiz.questions.length && (
                <p className="text-sm text-orange-600 mt-1">
                  ⚠️ Please answer all questions before submitting
                </p>
              )}
            </div>
            <button
              onClick={submitQuiz}
              disabled={submitting}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {submitting ? "Submitting..." : "Submit Quiz"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TakeQuiz;
