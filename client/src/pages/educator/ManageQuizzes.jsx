import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ManageQuizzes = () => {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [quizData, setQuizData] = useState({
    quizTitle: "",
    quizDescription: "",
    duration: 30,
    passingScore: 60,
    questions: [],
  });

  useEffect(() => {
    fetchEducatorQuizzes();
    fetchEducatorCourses();
  }, []);

  const fetchEducatorQuizzes = async () => {
    try {
      setLoading(true);
      const response = await api.get("/quizzes/educator/my-quizzes");
      if (response.data.success) {
        setQuizzes(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching quizzes:", error);
      toast.error("Failed to load quizzes");
    } finally {
      setLoading(false);
    }
  };

  const fetchEducatorCourses = async () => {
    try {
      const response = await api.get("/courses/educator/my-courses");
      if (response.data.success) {
        setCourses(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  };

  const handleAddQuestion = () => {
    setQuizData({
      ...quizData,
      questions: [
        ...quizData.questions,
        {
          questionText: "",
          questionType: "multiple-choice",
          options: [
            { optionText: "", isCorrect: false },
            { optionText: "", isCorrect: false },
            { optionText: "", isCorrect: false },
            { optionText: "", isCorrect: false },
          ],
          points: 1,
        },
      ],
    });
  };

  const handleQuestionTypeChange = (questionIndex, newType) => {
    const updatedQuestions = [...quizData.questions];
    updatedQuestions[questionIndex].questionType = newType;
    
    // Update options based on question type
    if (newType === "true-false") {
      updatedQuestions[questionIndex].options = [
        { optionText: "True", isCorrect: false },
        { optionText: "False", isCorrect: false },
      ];
    } else if (newType === "multiple-choice" && updatedQuestions[questionIndex].options.length === 2) {
      // If switching from true-false to multiple-choice, add more options
      updatedQuestions[questionIndex].options = [
        { optionText: "", isCorrect: false },
        { optionText: "", isCorrect: false },
        { optionText: "", isCorrect: false },
        { optionText: "", isCorrect: false },
      ];
    }
    
    setQuizData({ ...quizData, questions: updatedQuestions });
  };

  const handleQuestionChange = (index, field, value) => {
    const updatedQuestions = [...quizData.questions];
    
    if (field === "questionType") {
      handleQuestionTypeChange(index, value);
    } else {
      updatedQuestions[index][field] = value;
      setQuizData({ ...quizData, questions: updatedQuestions });
    }
  };

  const handleOptionChange = (questionIndex, optionIndex, field, value) => {
    const updatedQuestions = [...quizData.questions];
    const question = updatedQuestions[questionIndex];
    
    if (field === "isCorrect" && value) {
      // For both multiple choice and true-false, only one correct answer
      question.options.forEach((opt, idx) => {
        opt.isCorrect = idx === optionIndex;
      });
    } else if (field === "optionText" && question.questionType !== "true-false") {
      // Only allow editing option text for multiple-choice questions
      question.options[optionIndex][field] = value;
    }
    
    setQuizData({ ...quizData, questions: updatedQuestions });
  };

  const handleRemoveQuestion = (index) => {
    const updatedQuestions = quizData.questions.filter((_, i) => i !== index);
    setQuizData({ ...quizData, questions: updatedQuestions });
  };

  const handleCreateQuiz = async () => {
    if (!selectedCourse) {
      toast.error("Please select a course");
      return;
    }

    if (!quizData.quizTitle.trim()) {
      toast.error("Please enter quiz title");
      return;
    }

    if (quizData.questions.length === 0) {
      toast.error("Please add at least one question");
      return;
    }

    // Validate questions
    for (let i = 0; i < quizData.questions.length; i++) {
      const q = quizData.questions[i];
      if (!q.questionText.trim()) {
        toast.error(`Question ${i + 1} is empty`);
        return;
      }
      const hasCorrectAnswer = q.options.some((opt) => opt.isCorrect);
      if (!hasCorrectAnswer) {
        toast.error(`Question ${i + 1} must have at least one correct answer`);
        return;
      }
      
      // For multiple-choice, validate all options are filled
      if (q.questionType === "multiple-choice") {
        const allOptionsValid = q.options.every((opt) => opt.optionText.trim());
        if (!allOptionsValid) {
          toast.error(`All options in Question ${i + 1} must be filled`);
          return;
        }
      }
    }

    try {
      setLoading(true);
      const response = await api.post("/quizzes/create", {
        ...quizData,
        courseId: selectedCourse,
      });

      if (response.data.success) {
        toast.success("Quiz created successfully!");
        setShowCreateModal(false);
        setQuizData({
          quizTitle: "",
          quizDescription: "",
          duration: 30,
          passingScore: 60,
          questions: [],
        });
        setSelectedCourse("");
        fetchEducatorQuizzes();
      }
    } catch (error) {
      console.error("Error creating quiz:", error);
      toast.error(error.response?.data?.message || "Failed to create quiz");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    if (!window.confirm("Are you sure you want to delete this quiz?")) return;

    try {
      const response = await api.delete(`/quizzes/${quizId}`);
      if (response.data.success) {
        toast.success("Quiz deleted successfully");
        fetchEducatorQuizzes();
      }
    } catch (error) {
      console.error("Error deleting quiz:", error);
      toast.error("Failed to delete quiz");
    }
  };

  const viewQuizAttempts = (quizId) => {
    navigate(`/educator/quiz-attempts/${quizId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Manage Quizzes</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Create New Quiz
          </button>
        </div>

        {loading && !showCreateModal ? (
          <div className="text-center py-10">Loading...</div>
        ) : (
          <div className="grid gap-6">
            {quizzes.length === 0 ? (
              <div className="bg-white rounded-lg shadow p-8 text-center">
                <p className="text-gray-500">No quizzes created yet</p>
              </div>
            ) : (
              quizzes.map((quiz) => (
                <div
                  key={quiz._id}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {quiz.quizTitle}
                      </h3>
                      <p className="text-gray-600 mb-3">{quiz.quizDescription}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                        <span>Course: {quiz.course?.courseTitle}</span>
                        <span>Questions: {quiz.questions?.length}</span>
                        <span>Duration: {quiz.duration} min</span>
                        <span>Passing Score: {quiz.passingScore}%</span>
                        <span
                          className={`px-2 py-1 rounded ${
                            quiz.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {quiz.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => viewQuizAttempts(quiz._id)}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                      >
                        View Attempts
                      </button>
                      <button
                        onClick={() => handleDeleteQuiz(quiz._id)}
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Create Quiz Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
              <h2 className="text-2xl font-bold mb-4">Create New Quiz</h2>

              {/* Course Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Select Course</label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2"
                >
                  <option value="">Choose a course</option>
                  {courses.map((course) => (
                    <option key={course._id} value={course._id}>
                      {course.courseTitle}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quiz Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Quiz Title</label>
                  <input
                    type="text"
                    value={quizData.quizTitle}
                    onChange={(e) =>
                      setQuizData({ ...quizData, quizTitle: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg p-2"
                    placeholder="Enter quiz title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    value={quizData.duration}
                    onChange={(e) =>
                      setQuizData({ ...quizData, duration: parseInt(e.target.value) })
                    }
                    className="w-full border border-gray-300 rounded-lg p-2"
                    min="1"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={quizData.quizDescription}
                  onChange={(e) =>
                    setQuizData({ ...quizData, quizDescription: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg p-2"
                  rows="3"
                  placeholder="Enter quiz description"
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  Passing Score (%)
                </label>
                <input
                  type="number"
                  value={quizData.passingScore}
                  onChange={(e) =>
                    setQuizData({ ...quizData, passingScore: parseInt(e.target.value) })
                  }
                  className="w-full border border-gray-300 rounded-lg p-2"
                  min="0"
                  max="100"
                />
              </div>

              {/* Questions */}
              <div className="mb-4">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-lg font-semibold">Questions</h3>
                  <button
                    onClick={handleAddQuestion}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                    Add Question
                  </button>
                </div>

                {quizData.questions.map((question, qIndex) => (
                  <div key={qIndex} className="border border-gray-200 rounded-lg p-4 mb-4">
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="font-medium">Question {qIndex + 1}</h4>
                      <button
                        onClick={() => handleRemoveQuestion(qIndex)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="mb-3">
                      <input
                        type="text"
                        value={question.questionText}
                        onChange={(e) =>
                          handleQuestionChange(qIndex, "questionText", e.target.value)
                        }
                        className="w-full border border-gray-300 rounded-lg p-2"
                        placeholder="Enter question text"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <label className="block text-sm mb-1">Question Type</label>
                        <select
                          value={question.questionType}
                          onChange={(e) =>
                            handleQuestionChange(qIndex, "questionType", e.target.value)
                          }
                          className="w-full border border-gray-300 rounded-lg p-2"
                        >
                          <option value="multiple-choice">Multiple Choice</option>
                          <option value="true-false">True/False</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm mb-1">Points</label>
                        <input
                          type="number"
                          value={question.points}
                          onChange={(e) =>
                            handleQuestionChange(
                              qIndex,
                              "points",
                              parseInt(e.target.value)
                            )
                          }
                          className="w-full border border-gray-300 rounded-lg p-2"
                          min="1"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium">
                        {question.questionType === "true-false" 
                          ? "Select Correct Answer" 
                          : "Options (Select the correct answer)"}
                      </label>
                      {question.options.map((option, oIndex) => (
                        <div key={oIndex} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`correct-${qIndex}`}
                            checked={option.isCorrect}
                            onChange={() =>
                              handleOptionChange(qIndex, oIndex, "isCorrect", true)
                            }
                            className="w-4 h-4"
                            title="Mark as correct answer"
                          />
                          {question.questionType === "true-false" ? (
                            <div className="flex-1 border border-gray-300 rounded-lg p-2 bg-gray-50">
                              <span className="font-medium">{option.optionText}</span>
                            </div>
                          ) : (
                            <input
                              type="text"
                              value={option.optionText}
                              onChange={(e) =>
                                handleOptionChange(
                                  qIndex,
                                  oIndex,
                                  "optionText",
                                  e.target.value
                                )
                              }
                              className="flex-1 border border-gray-300 rounded-lg p-2"
                              placeholder={`Option ${oIndex + 1}`}
                            />
                          )}
                        </div>
                      ))}
                      <p className="text-xs text-gray-500 mt-1">
                        {question.questionType === "true-false"
                          ? "Click the radio button next to the correct answer"
                          : "Click the radio button to mark the correct answer"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Modal Actions */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    setQuizData({
                      quizTitle: "",
                      quizDescription: "",
                      duration: 30,
                      passingScore: 60,
                      questions: [],
                    });
                    setSelectedCourse("");
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateQuiz}
                  disabled={loading}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {loading ? "Creating..." : "Create Quiz"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageQuizzes;
