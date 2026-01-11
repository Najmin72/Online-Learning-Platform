import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { toast } from "react-toastify";
import Loading from "../../components/student/Loading";
import { assets } from "../../assets/assets";

const CourseAssignments = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [driveLink, setDriveLink] = useState("");

  useEffect(() => {
    fetchCourseAndAssignments();
  }, [courseId]);

  const fetchCourseAndAssignments = async () => {
    try {
      setLoading(true);
      
      // Fetch course details
      const courseResponse = await api.get(`/courses/${courseId}/content`);
      if (courseResponse.data.success) {
        setCourse(courseResponse.data.data);
      }

      // Fetch assignments
      const assignmentsResponse = await api.get(`/assignments/course/${courseId}`);
      console.log("Assignments response:", assignmentsResponse.data);
      if (assignmentsResponse.data.success) {
        setAssignments(assignmentsResponse.data.data);
        console.log("Assignments data:", assignmentsResponse.data.data);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      console.error("Error details:", error.response?.data);
      toast.error("Failed to load assignments");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAssignment = async (e) => {
    e.preventDefault();

    // Validate Drive link
    if (!driveLink.includes("drive.google.com")) {
      toast.error("Please provide a valid Google Drive link");
      return;
    }

    try {
      const response = await api.post(`/assignments/${selectedAssignment._id}/submit`, {
        submissionLink: driveLink,
      });

      if (response.data.success) {
        toast.success("Assignment submitted successfully");
        setShowSubmitModal(false);
        setDriveLink("");
        setSelectedAssignment(null);
        fetchCourseAndAssignments();
      }
    } catch (error) {
      console.error("Error submitting assignment:", error);
      toast.error(error.response?.data?.message || "Failed to submit assignment");
    }
  };

  const openSubmitModal = (assignment) => {
    setSelectedAssignment(assignment);
    setDriveLink(assignment.mySubmission?.submissionLink || "");
    setShowSubmitModal(true);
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

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  const getStatusBadge = (assignment) => {
    if (assignment.mySubmission) {
      if (assignment.mySubmission.status === 'graded') {
        return (
          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
            Graded
          </span>
        );
      }
      return (
        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
          Submitted
        </span>
      );
    }
    
    if (isOverdue(assignment.dueDate)) {
      return (
        <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
          Overdue
        </span>
      );
    }
    
    return (
      <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
        Pending
      </span>
    );
  };

  if (loading) return <Loading />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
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

      {/* Assignments List */}
      {assignments.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500 text-lg">No assignments available</p>
        </div>
      ) : (
        <div className="space-y-6">
          {console.log("Rendering assignments:", assignments)}
          {assignments.map((assignment) => {
            console.log("Assignment:", assignment);
            return (
            <div
              key={assignment._id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-gray-900">
                      {assignment.assignmentTitle}
                    </h3>
                    {getStatusBadge(assignment)}
                  </div>
                  
                  <p className="text-gray-600 whitespace-pre-wrap">{assignment.assignmentQuestion}</p>
                </div>
              </div>

              {/* Assignment Details */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4 text-sm">
                <div>
                  <span className="text-gray-500">Due Date:</span>
                  <p className={`font-medium ${isOverdue(assignment.dueDate) ? 'text-red-600' : ''}`}>
                    {formatDate(assignment.dueDate)}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Max Score:</span>
                  <p className="font-medium">{assignment.maxScore}</p>
                </div>
                {assignment.mySubmission && (
                  <div>
                    <span className="text-gray-500">Your Score:</span>
                    <p className="font-medium">
                      {assignment.mySubmission.scoreObtained !== null && assignment.mySubmission.scoreObtained !== undefined
                        ? `${assignment.mySubmission.scoreObtained} / ${assignment.maxScore}`
                        : 'Not graded yet'}
                    </p>
                  </div>
                )}
              </div>

              {/* Submission Info */}
              {assignment.mySubmission && (
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <p className="text-sm text-gray-600">
                        Submitted on: {formatDate(assignment.mySubmission.submittedAt)}
                      </p>
                      <a
                        href={assignment.mySubmission.submissionLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:underline text-sm"
                      >
                        View your submission
                      </a>
                      
                      {assignment.mySubmission.feedback && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm font-medium text-gray-700">Feedback:</p>
                          <p className="text-sm text-gray-600 mt-1">
                            {assignment.mySubmission.feedback}
                          </p>
                        </div>
                      )}
                    </div>

                    {assignment.mySubmission.status !== 'graded' && (
                      <button
                        onClick={() => openSubmitModal(assignment)}
                        className="bg-yellow-500 text-white px-6 py-2 rounded-lg hover:bg-yellow-600 whitespace-nowrap"
                      >
                        Resubmit
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              {!assignment.mySubmission && (
                <div className="mt-4">
                  <button
                    onClick={() => openSubmitModal(assignment)}
                    className={`px-6 py-2 rounded-lg font-medium ${
                      isOverdue(assignment.dueDate)
                        ? 'bg-gray-400 text-white cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                    disabled={isOverdue(assignment.dueDate)}
                  >
                    {isOverdue(assignment.dueDate) ? 'Overdue' : 'Submit Assignment'}
                  </button>
                </div>
              )}
            </div>
          )})}
        </div>
      )}

      {/* Submit Assignment Modal */}
      {showSubmitModal && selectedAssignment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-lg w-full p-6">
            <h2 className="text-2xl font-bold mb-4">
              {selectedAssignment.mySubmission ? 'Resubmit' : 'Submit'} Assignment
            </h2>
            
            <div className="mb-4">
              <h3 className="font-semibold text-lg">{selectedAssignment.assignmentTitle}</h3>
              <p className="text-sm text-gray-600 mt-2">
                Due: {formatDate(selectedAssignment.dueDate)}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-900">
                <strong>Instructions:</strong>
              </p>
              <ol className="text-sm text-blue-800 mt-2 space-y-1 list-decimal list-inside">
                <li>Prepare your assignment as a PDF document</li>
                <li>Upload it to your Google Drive</li>
                <li>Make sure the file is set to "Anyone with the link can view"</li>
                <li>Copy the shareable link and paste it below</li>
              </ol>
            </div>

            <form onSubmit={handleSubmitAssignment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Google Drive Link *
                </label>
                <input
                  type="url"
                  value={driveLink}
                  onChange={(e) => setDriveLink(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://drive.google.com/file/d/..."
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Make sure your file is accessible to anyone with the link
                </p>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowSubmitModal(false);
                    setDriveLink("");
                    setSelectedAssignment(null);
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  {selectedAssignment.mySubmission ? 'Resubmit' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseAssignments;
