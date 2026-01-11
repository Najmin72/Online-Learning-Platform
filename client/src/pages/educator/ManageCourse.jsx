import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { assets } from "../../assets/assets";
import api from "../../utils/api";
import { toast } from "react-toastify";
import Loading from "../../components/student/Loading";

const ManageCourse = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingChapter, setEditingChapter] = useState(null);
  const [editingLecture, setEditingLecture] = useState(null);
  const [showAddChapterModal, setShowAddChapterModal] = useState(false);
  const [showAddLectureModal, setShowAddLectureModal] = useState(false);
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(null);
  
  const [newChapterTitle, setNewChapterTitle] = useState("");
  const [newLecture, setNewLecture] = useState({
    lectureTitle: "",
    lectureUrl: "",
    lectureDuration: "",
    lecturePreviewFree: false,
  });
  
  // PDF management states
  const [showAddPdfModal, setShowAddPdfModal] = useState(false);
  const [newPdf, setNewPdf] = useState({ pdfTitle: "", pdfUrl: "" });
  const [editingPdfIndex, setEditingPdfIndex] = useState(null);

  // Fetch course details
  const fetchCourse = async () => {
    try {
      setLoading(true);
      // Use /content endpoint to get full course data including all chapters
      const response = await api.get(`/courses/${courseId}/content`);
      if (response.data.success) {
        setCourse(response.data.data);
        console.log("Course data loaded:", response.data.data); // Debug log
      }
    } catch (error) {
      console.error("Error fetching course:", error);
      toast.error("Failed to load course");
      navigate("/educator/my-courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [courseId]);

  // Add new chapter
  const handleAddChapter = async () => {
    if (!newChapterTitle.trim()) {
      toast.error("Chapter title is required");
      return;
    }

    try {
      console.log("Adding chapter:", newChapterTitle, "to course:", courseId);
      const response = await api.post("/courses/add-chapter", {
        courseId,
        chapterTitle: newChapterTitle.trim(),
      });

      console.log("Add chapter response:", response.data);

      if (response.data.success) {
        toast.success("Chapter added successfully");
        setShowAddChapterModal(false);
        setNewChapterTitle("");
        // Refetch course data to show new chapter
        await fetchCourse();
      }
    } catch (error) {
      console.error("Error adding chapter:", error);
      toast.error(error.response?.data?.message || "Failed to add chapter");
    }
  };

  // Update chapter title
  const handleUpdateChapter = async (chapterIndex, newTitle) => {
    if (!newTitle.trim()) {
      toast.error("Chapter title cannot be empty");
      return;
    }

    try {
      const response = await api.put("/courses/update-chapter", {
        courseId,
        chapterIndex,
        chapterTitle: newTitle.trim(),
      });

      if (response.data.success) {
        toast.success("Chapter updated successfully");
        setEditingChapter(null);
        fetchCourse();
      }
    } catch (error) {
      console.error("Error updating chapter:", error);
      toast.error(error.response?.data?.message || "Failed to update chapter");
    }
  };

  // Delete chapter
  const handleDeleteChapter = async (chapterIndex) => {
    if (!window.confirm("Are you sure you want to delete this chapter? All lectures will be removed.")) {
      return;
    }

    try {
      const response = await api.delete("/courses/delete-chapter", {
        data: { courseId, chapterIndex },
      });

      if (response.data.success) {
        toast.success("Chapter deleted successfully");
        fetchCourse();
      }
    } catch (error) {
      console.error("Error deleting chapter:", error);
      toast.error(error.response?.data?.message || "Failed to delete chapter");
    }
  };

  // Add lecture to chapter
  const handleAddLecture = async () => {
    if (!newLecture.lectureTitle.trim() || !newLecture.lectureUrl.trim()) {
      toast.error("Lecture title and URL are required");
      return;
    }

    try {
      const response = await api.post("/courses/add-lecture", {
        courseId,
        chapterIndex: selectedChapterIndex,
        lectureTitle: newLecture.lectureTitle.trim(),
        lectureUrl: newLecture.lectureUrl.trim(),
        lectureDuration: parseInt(newLecture.lectureDuration) || 0,
        lecturePreviewFree: newLecture.lecturePreviewFree,
      });

      if (response.data.success) {
        toast.success("Lecture added successfully");
        setShowAddLectureModal(false);
        setNewLecture({
          lectureTitle: "",
          lectureUrl: "",
          lectureDuration: "",
          lecturePreviewFree: false,
        });
        setSelectedChapterIndex(null);
        fetchCourse();
      }
    } catch (error) {
      console.error("Error adding lecture:", error);
      toast.error(error.response?.data?.message || "Failed to add lecture");
    }
  };

  // Update lecture
  const handleUpdateLecture = async (chapterIndex, lectureIndex, updatedLecture) => {
    if (!updatedLecture.lectureTitle.trim() || !updatedLecture.lectureUrl.trim()) {
      toast.error("Lecture title and URL are required");
      return;
    }

    try {
      const response = await api.put("/courses/update-lecture", {
        courseId,
        chapterIndex,
        lectureIndex,
        lectureTitle: updatedLecture.lectureTitle.trim(),
        lectureUrl: updatedLecture.lectureUrl.trim(),
        lectureDuration: parseInt(updatedLecture.lectureDuration) || 0,
        lecturePreviewFree: updatedLecture.lecturePreviewFree,
      });

      if (response.data.success) {
        toast.success("Lecture updated successfully");
        setEditingLecture(null);
        fetchCourse();
      }
    } catch (error) {
      console.error("Error updating lecture:", error);
      toast.error(error.response?.data?.message || "Failed to update lecture");
    }
  };

  // Delete lecture
  const handleDeleteLecture = async (chapterIndex, lectureIndex) => {
    if (!window.confirm("Are you sure you want to delete this lecture?")) {
      return;
    }

    try {
      const response = await api.delete("/courses/delete-lecture", {
        data: { courseId, chapterIndex, lectureIndex },
      });

      if (response.data.success) {
        toast.success("Lecture deleted successfully");
        fetchCourse();
      }
    } catch (error) {
      console.error("Error deleting lecture:", error);
      toast.error(error.response?.data?.message || "Failed to delete lecture");
    }
  };

  // Add PDF
  const handleAddPdf = async () => {
    if (!newPdf.pdfTitle.trim() || !newPdf.pdfUrl.trim()) {
      toast.error("PDF title and URL are required");
      return;
    }

    try {
      const response = await api.post("/courses/add-pdf", {
        courseId,
        pdfTitle: newPdf.pdfTitle.trim(),
        pdfUrl: newPdf.pdfUrl.trim(),
      });

      if (response.data.success) {
        toast.success("PDF added successfully");
        setShowAddPdfModal(false);
        setNewPdf({ pdfTitle: "", pdfUrl: "" });
        fetchCourse();
      }
    } catch (error) {
      console.error("Error adding PDF:", error);
      toast.error(error.response?.data?.message || "Failed to add PDF");
    }
  };

  // Update PDF
  const handleUpdatePdf = async (pdfIndex, updatedPdf) => {
    if (!updatedPdf.pdfTitle.trim() || !updatedPdf.pdfUrl.trim()) {
      toast.error("PDF title and URL are required");
      return;
    }

    try {
      const response = await api.put("/courses/update-pdf", {
        courseId,
        pdfIndex,
        pdfTitle: updatedPdf.pdfTitle.trim(),
        pdfUrl: updatedPdf.pdfUrl.trim(),
      });

      if (response.data.success) {
        toast.success("PDF updated successfully");
        setEditingPdfIndex(null);
        fetchCourse();
      }
    } catch (error) {
      console.error("Error updating PDF:", error);
      toast.error(error.response?.data?.message || "Failed to update PDF");
    }
  };

  // Delete PDF
  const handleDeletePdf = async (pdfIndex) => {
    if (!window.confirm("Are you sure you want to delete this PDF?")) return;

    try {
      const response = await api.delete("/courses/delete-pdf", {
        data: { courseId, pdfIndex },
      });

      if (response.data.success) {
        toast.success("PDF deleted successfully");
        fetchCourse();
      }
    } catch (error) {
      console.error("Error deleting PDF:", error);
      toast.error(error.response?.data?.message || "Failed to delete PDF");
    }
  };

  if (loading) return <Loading />;
  if (!course) return null;

  // Debug: Log course content before rendering
  console.log("Rendering course:", course);
  console.log("Course content array:", course.courseContent);
  console.log("Number of chapters:", course.courseContent?.length || 0);

  return (
    <div className="min-h-screen overflow-auto md:p-8 p-4">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate("/educator/my-courses")}
          className="p-2 hover:bg-gray-100 rounded"
        >
          <img src={assets.arrow_icon} alt="Back" className="w-5 h-5 rotate-180" />
        </button>
        <div>
          <h1 className="text-2xl font-semibold">{course.courseTitle}</h1>
          <p className="text-sm text-gray-500">Manage course content</p>
        </div>
      </div>

      {/* Course Info Summary */}
      <div className="bg-white border rounded-lg p-6 mb-6">
        <div className="flex gap-6">
          <img
            src={course.courseThumbnail}
            alt={course.courseTitle}
            className="w-48 h-32 object-cover rounded"
          />
          <div className="flex-1">
            <h2 className="text-lg font-semibold mb-2">{course.courseTitle}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
              <div>
                <span className="text-gray-500">Price:</span>
                <p className="font-medium">${course.coursePrice}</p>
              </div>
              <div>
                <span className="text-gray-500">Enrolled:</span>
                <p className="font-medium">{course.enrolledStudents?.length || 0} students</p>
              </div>
              <div>
                <span className="text-gray-500">Chapters:</span>
                <p className="font-medium">{course.courseContent?.length || 0}</p>
              </div>
              <div>
                <span className="text-gray-500">Total Lectures:</span>
                <p className="font-medium">
                  {course.courseContent?.reduce((total, ch) => total + ch.chapterContent.length, 0) || 0}
                </p>
              </div>
            </div>
            
            {/* Quick Actions */}
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => navigate(`/educator/manage-assignments/${courseId}`)}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm"
              >
                📝 Manage Assignments
              </button>
              <button
                onClick={() => navigate(`/educator/manage-quizzes`)}
                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 text-sm"
              >
                📋 Manage Quizzes
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content Management */}
      <div className="bg-white border rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Course Content</h2>
          <button
            onClick={() => setShowAddChapterModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            <img src={assets.add_icon} alt="" className="w-4 h-4 invert" />
            Add Chapter
          </button>
        </div>

        {!course.courseContent || course.courseContent.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No chapters added yet</p>
            <button
              onClick={() => setShowAddChapterModal(true)}
              className="mt-4 text-blue-600 hover:underline"
            >
              Add your first chapter
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {course.courseContent.map((chapter, chapterIndex) => (
              <div key={chapterIndex} className="border rounded-lg overflow-hidden">
                {/* Chapter Header */}
                <div className="bg-gray-50 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      {editingChapter === chapterIndex ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            defaultValue={chapter.chapterTitle}
                            onBlur={(e) => handleUpdateChapter(chapterIndex, e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                handleUpdateChapter(chapterIndex, e.target.value);
                              }
                            }}
                            className="flex-1 border rounded px-3 py-1"
                            autoFocus
                          />
                          <button
                            onClick={() => setEditingChapter(null)}
                            className="text-gray-600 text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-lg">
                            Chapter {chapterIndex + 1}: {chapter.chapterTitle}
                          </span>
                          <span className="text-sm text-gray-500">
                            ({chapter.chapterContent.length} lectures)
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {editingChapter !== chapterIndex && (
                        <>
                          <button
                            onClick={() => setEditingChapter(chapterIndex)}
                            className="text-blue-600 text-sm hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => {
                              setSelectedChapterIndex(chapterIndex);
                              setShowAddLectureModal(true);
                            }}
                            className="text-green-600 text-sm hover:underline"
                          >
                            Add Lecture
                          </button>
                          <button
                            onClick={() => handleDeleteChapter(chapterIndex)}
                            className="text-red-600 text-sm hover:underline"
                          >
                            Delete Chapter
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Lectures List */}
                <div className="p-4">
                  {chapter.chapterContent.length === 0 ? (
                    <p className="text-gray-500 text-sm text-center py-4">No lectures added</p>
                  ) : (
                    <div className="space-y-2">
                      {chapter.chapterContent.map((lecture, lectureIndex) => (
                        <div
                          key={lectureIndex}
                          className="flex items-start justify-between p-3 bg-gray-50 rounded hover:bg-gray-100"
                        >
                          {editingLecture === `${chapterIndex}-${lectureIndex}` ? (
                            <div className="flex-1 space-y-2">
                              <input
                                type="text"
                                defaultValue={lecture.lectureTitle}
                                placeholder="Lecture Title"
                                className="w-full border rounded px-3 py-2"
                                id={`title-${chapterIndex}-${lectureIndex}`}
                              />
                              <input
                                type="url"
                                defaultValue={lecture.lectureUrl}
                                placeholder="Video URL"
                                className="w-full border rounded px-3 py-2"
                                id={`url-${chapterIndex}-${lectureIndex}`}
                              />
                              <div className="flex gap-2">
                                <input
                                  type="number"
                                  defaultValue={lecture.lectureDuration}
                                  placeholder="Duration (min)"
                                  className="border rounded px-3 py-2"
                                  id={`duration-${chapterIndex}-${lectureIndex}`}
                                />
                                <label className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    defaultChecked={lecture.lecturePreviewFree}
                                    id={`preview-${chapterIndex}-${lectureIndex}`}
                                  />
                                  <span className="text-sm">Free Preview</span>
                                </label>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    const updatedLecture = {
                                      lectureTitle: document.getElementById(`title-${chapterIndex}-${lectureIndex}`).value,
                                      lectureUrl: document.getElementById(`url-${chapterIndex}-${lectureIndex}`).value,
                                      lectureDuration: document.getElementById(`duration-${chapterIndex}-${lectureIndex}`).value,
                                      lecturePreviewFree: document.getElementById(`preview-${chapterIndex}-${lectureIndex}`).checked,
                                    };
                                    handleUpdateLecture(chapterIndex, lectureIndex, updatedLecture);
                                  }}
                                  className="bg-blue-600 text-white px-4 py-1 rounded text-sm hover:bg-blue-700"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={() => setEditingLecture(null)}
                                  className="bg-gray-300 text-gray-700 px-4 py-1 rounded text-sm hover:bg-gray-400"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-start gap-3 flex-1">
                                <img src={assets.play_icon} alt="" className="w-5 h-5 mt-1" />
                                <div>
                                  <p className="font-medium">{lecture.lectureTitle}</p>
                                  <div className="flex gap-3 text-sm text-gray-500 mt-1">
                                    <span>{lecture.lectureDuration} min</span>
                                    {lecture.lecturePreviewFree && (
                                      <span className="text-green-600">• Free Preview</span>
                                    )}
                                  </div>
                                  <a
                                    href={lecture.lectureUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs text-blue-600 hover:underline"
                                  >
                                    {lecture.lectureUrl}
                                  </a>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => setEditingLecture(`${chapterIndex}-${lectureIndex}`)}
                                  className="text-blue-600 text-sm hover:underline"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteLecture(chapterIndex, lectureIndex)}
                                  className="text-red-600 text-sm hover:underline"
                                >
                                  Delete
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Course PDFs Management */}
      <div className="bg-white border rounded-lg p-6 mt-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Course PDFs</h2>
          <button
            onClick={() => setShowAddPdfModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            <img src={assets.add_icon} alt="" className="w-4 h-4 invert" />
            Add PDF
          </button>
        </div>

        {!course.coursePdfs || course.coursePdfs.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No PDFs added yet</p>
            <button
              onClick={() => setShowAddPdfModal(true)}
              className="mt-4 text-blue-600 hover:underline"
            >
              Add your first PDF
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {course.coursePdfs.map((pdf, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                {editingPdfIndex === index ? (
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      defaultValue={pdf.pdfTitle}
                      id={`pdf-title-${index}`}
                      className="w-full border rounded px-3 py-2"
                    />
                    <input
                      type="url"
                      defaultValue={pdf.pdfUrl}
                      id={`pdf-url-${index}`}
                      className="w-full border rounded px-3 py-2"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const updated = {
                            pdfTitle: document.getElementById(`pdf-title-${index}`).value,
                            pdfUrl: document.getElementById(`pdf-url-${index}`).value,
                          };
                          handleUpdatePdf(index, updated);
                        }}
                        className="bg-blue-600 text-white px-4 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingPdfIndex(null)}
                        className="bg-gray-300 text-gray-700 px-4 py-1 rounded text-sm hover:bg-gray-400"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3 flex-1">
                      <div>
                        <p className="font-medium">{pdf.pdfTitle}</p>
                        <a
                          href={pdf.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-blue-600 hover:underline"
                        >
                          Open PDF
                        </a>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingPdfIndex(index)}
                        className="text-blue-600 text-sm hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeletePdf(index)}
                        className="text-red-600 text-sm hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Chapter Modal */}
      {showAddChapterModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Add New Chapter</h3>
            <input
              type="text"
              value={newChapterTitle}
              onChange={(e) => setNewChapterTitle(e.target.value)}
              placeholder="Chapter Title"
              className="w-full border rounded px-3 py-2 mb-4"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddChapter}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Add Chapter
              </button>
              <button
                onClick={() => {
                  setShowAddChapterModal(false);
                  setNewChapterTitle("");
                }}
                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Lecture Modal */}
      {showAddLectureModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Add New Lecture</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Lecture Title *</label>
                <input
                  type="text"
                  value={newLecture.lectureTitle}
                  onChange={(e) => setNewLecture({ ...newLecture, lectureTitle: e.target.value })}
                  placeholder="Introduction to React"
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Video URL *</label>
                <input
                  type="url"
                  value={newLecture.lectureUrl}
                  onChange={(e) => setNewLecture({ ...newLecture, lectureUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full border rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  value={newLecture.lectureDuration}
                  onChange={(e) => setNewLecture({ ...newLecture, lectureDuration: e.target.value })}
                  placeholder="15"
                  className="w-full border rounded px-3 py-2"
                  min="0"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="newLecturePreview"
                  checked={newLecture.lecturePreviewFree}
                  onChange={(e) => setNewLecture({ ...newLecture, lecturePreviewFree: e.target.checked })}
                />
                <label htmlFor="newLecturePreview" className="text-sm">Free Preview</label>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={handleAddLecture}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Add Lecture
              </button>
              <button
                onClick={() => {
                  setShowAddLectureModal(false);
                  setSelectedChapterIndex(null);
                  setNewLecture({
                    lectureTitle: "",
                    lectureUrl: "",
                    lectureDuration: "",
                    lecturePreviewFree: false,
                  });
                }}
                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add PDF Modal */}
      {showAddPdfModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Add New PDF</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">PDF Title *</label>
                <input
                  type="text"
                  value={newPdf.pdfTitle}
                  onChange={(e) => setNewPdf({ ...newPdf, pdfTitle: e.target.value })}
                  placeholder="Chapter Notes"
                  className="w-full border rounded px-3 py-2"
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">PDF URL *</label>
                <input
                  type="url"
                  value={newPdf.pdfUrl}
                  onChange={(e) => setNewPdf({ ...newPdf, pdfUrl: e.target.value })}
                  placeholder="https://.../file.pdf"
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={handleAddPdf}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Add PDF
              </button>
              <button
                onClick={() => {
                  setShowAddPdfModal(false);
                  setNewPdf({ pdfTitle: "", pdfUrl: "" });
                }}
                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageCourse;
