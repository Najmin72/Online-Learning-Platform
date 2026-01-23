import React, { useEffect, useState, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../utils/api";
import { toast } from "react-toastify";
import Loading from "../../components/student/Loading";
import { assets } from "../../assets/assets";
import { AppContext } from "../../context/AppContext";

const ManageAssignments = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { allCourses, user } = useContext(AppContext);
  
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [myCourses, setMyCourses] = useState([]);
  
  const [formData, setFormData] = useState({
    assignmentTitle: "",
    assignmentQuestion: "",
    dueDate: "",
    maxScore: 100,
  });

  const [gradeData, setGradeData] = useState({
    scoreObtained: "",
    feedback: "",
  });

  // Fetch course and assignments
  useEffect(() => {
    if (courseId) {
      fetchCourseAndAssignments();
    } else {
      // Filter courses created by this educator
      if (user && allCourses.length > 0) {
        const educatorCourses = allCourses.filter(course => course.instructor?._id === user._id);
        setMyCourses(educatorCourses);
      }
      setLoading(false);
    }
  }, [courseId, allCourses, user]);

  const fetchCourseAndAssignments = async () => {
    try {
      setLoading(true);
      
      // Fetch course details
      const courseResponse = await api.get(`/courses/${courseId}/content`);
      if (courseResponse.data.success) {
        setCourse(courseResponse.data.data);
      }

      // Fetch assignments
      const assignmentsResponse = await api.get(`/assignments/educator/course/${courseId}`);
      if (assignmentsResponse.data.success) {
        setAssignments(assignmentsResponse.data.data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load assignments");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.post("/assignments/create", {
        courseId,
        ...formData,
      });

      if (response.data.success) {
        toast.success("Assignment created successfully");
        setShowCreateModal(false);
        setFormData({
          assignmentTitle: "",
          assignmentQuestion: "",
          dueDate: "",
          maxScore: 100,
        });
        fetchCourseAndAssignments();
      }
    } catch (error) {
      console.error("Error creating assignment:", error);
      toast.error(error.response?.data?.message || "Failed to create assignment");
    }
  };

  const handleDeleteAssignment = async (assignmentId) => {
    if (!window.confirm("Are you sure you want to delete this assignment?")) {
      return;
    }

    try {
      const response = await api.delete(`/assignments/${assignmentId}`);
      if (response.data.success) {
        toast.success("Assignment deleted successfully");
        fetchCourseAndAssignments();
      }
    } catch (error) {
      console.error("Error deleting assignment:", error);
      toast.error(error.response?.data?.message || "Failed to delete assignment");
    }
  };

  const handleViewSubmissions = (assignment) => {
    setSelectedAssignment(assignment);
    setShowSubmissionsModal(true);
  };

  const handleGradeSubmission = (assignment, submission) => {
    setSelectedAssignment(assignment);
    setSelectedSubmission(submission);
    setGradeData({
      scoreObtained: submission.scoreObtained || "",
      feedback: submission.feedback || "",
    });
    setShowGradeModal(true);
  };

  const submitGrade = async (e) => {
    e.preventDefault();

    try {
      const response = await api.post(`/assignments/${selectedAssignment._id}/submissions/${selectedSubmission._id}/grade`, {
        scoreObtained: parseFloat(gradeData.scoreObtained),
        feedback: gradeData.feedback,
      });

      if (response.data.success) {
        toast.success("Graded successfully");
        setShowGradeModal(false);
        setGradeData({ scoreObtained: "", feedback: "" });
        fetchCourseAndAssignments();
        // Refresh submissions modal
        const updatedAssignment = assignments.find(a => a._id === selectedAssignment._id);
        setSelectedAssignment(updatedAssignment);
      }
    } catch (error) {
      console.error("Error grading submission:", error);
      toast.error(error.response?.data?.message || "Failed to grade submission");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) return <Loading />;

  // Show course selection if no courseId
  if (!courseId) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Manage Assignments</h1>
        <p className="text-gray-600 mb-6">Select a course to manage its assignments:</p>
        
        {myCourses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">You haven't created any courses yet.</p>
            <button
              onClick={() => navigate('/educator/add-courses')}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              Create Your First Course
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myCourses.map((course) => (
              <div
                key={course._id}
                onClick={() => navigate(`/educator/manage-assignments/${course._id}`)}
                className="border border-gray-200 rounded-lg p-6 hover:shadow-lg cursor-pointer transition-shadow"
              >
                <img
                  src={course.courseThumbnail}
                  alt={course.courseTitle}
                  className="w-full h-40 object-cover rounded-lg mb-4"
                />
                <h3 className="font-semibold text-lg text-gray-900 mb-2">
                  {course.courseTitle}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {course.courseDescription?.replace(/<[^>]*>/g, '')}
                </p>
                <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700">
                  Manage Assignments
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            ← Back to Course
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            Assignments - {course?.courseTitle}
          </h1>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <img src={assets.add_icon} alt="Add" className="w-5 h-5" />
          Create Assignment
        </button>
      </div>

      {/* Assignments List */}
      {assignments.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500 text-lg">No assignments created yet</p>
          <p className="text-gray-400 mt-2">Create your first assignment to get started</p>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => (
            <div
              key={assignment._id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {assignment.assignmentTitle}
                  </h3>
                  <p className="text-gray-600 mb-4 whitespace-pre-wrap">{assignment.assignmentQuestion}</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Due Date:</span>
                      <p className="font-medium">{formatDate(assignment.dueDate)}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Max Score:</span>
                      <p className="font-medium">{assignment.maxScore}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Submissions:</span>
                      <p className="font-medium">
                        {assignment.submissions?.length || 0}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500">Graded:</span>
                      <p className="font-medium">
                        {assignment.submissions?.filter(s => s.status === 'graded').length || 0} / {assignment.submissions?.length || 0}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleViewSubmissions(assignment)}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                  >
                    View Submissions
                  </button>
                  <button
                    onClick={() => handleDeleteAssignment(assignment._id)}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Assignment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">Create New Assignment</h2>
            
            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assignment Title *
                </label>
                <input
                  type="text"
                  value={formData.assignmentTitle}
                  onChange={(e) => setFormData({ ...formData, assignmentTitle: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assignment Question *
                </label>
                <textarea
                  value={formData.assignmentQuestion}
                  onChange={(e) => setFormData({ ...formData, assignmentQuestion: e.target.value })}
                  rows="6"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe the assignment requirements..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date *
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Max Score *
                  </label>
                  <input
                    type="number"
                    value={formData.maxScore}
                    onChange={(e) => setFormData({ ...formData, maxScore: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submissions Modal */}
      {showSubmissionsModal && selectedAssignment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-5xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">
              Submissions - {selectedAssignment.assignmentTitle}
            </h2>

            {selectedAssignment.submissions?.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No submissions yet</p>
            ) : (
              <div className="space-y-4">
                {selectedAssignment.submissions?.map((submission, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-4">
                        <img
                          src={submission.student.imageUrl || assets.profile_img}
                          alt={submission.student.name}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        <div>
                          <p className="font-semibold">{submission.student.name}</p>
                          <p className="text-sm text-gray-500">{submission.student.email}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            Submitted: {formatDate(submission.submittedAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          {submission.status === 'graded' ? (
                            <div>
                              <p className="text-lg font-bold text-green-600">
                                {submission.scoreObtained} / {selectedAssignment.maxScore}
                              </p>
                              <p className="text-xs text-gray-500">
                                Graded: {formatDate(submission.gradedAt)}
                              </p>
                            </div>
                          ) : (
                            <span className="text-yellow-600 font-medium">Pending</span>
                          )}
                        </div>

                        <a
                          href={submission.submissionLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                        >
                          View Answer
                        </a>
                        
                        <button
                          onClick={() => handleGradeSubmission(selectedAssignment, submission)}
                          className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                        >
                          {submission.status === 'graded' ? "Edit Grade" : "Grade"}
                        </button>
                      </div>
                    </div>

                    {submission.feedback && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Feedback:</span> {submission.feedback}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowSubmissionsModal(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grade Modal */}
      {showGradeModal && selectedSubmission && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-2xl font-bold mb-4">Grade Submission</h2>
            
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                Student: <span className="font-medium">{selectedSubmission.student.name}</span>
              </p>
              <a
                href={selectedSubmission.submissionLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline text-sm"
              >
                View Answer Document
              </a>
            </div>

            <form onSubmit={submitGrade} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Score (out of {selectedAssignment.maxScore}) *
                </label>
                <input
                  type="number"
                  value={gradeData.scoreObtained}
                  onChange={(e) => setGradeData({ ...gradeData, scoreObtained: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="0"
                  max={selectedAssignment.maxScore}
                  step="0.5"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Feedback (Optional)
                </label>
                <textarea
                  value={gradeData.feedback}
                  onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Add feedback for the student..."
                />
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowGradeModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Submit Grade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAssignments;
