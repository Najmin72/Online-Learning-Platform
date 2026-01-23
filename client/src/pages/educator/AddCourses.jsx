import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../context/AppContext";
import { assets } from "../../assets/assets";
import api from "../../utils/api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AddCourses = () => {
  const navigate = useNavigate();
  const quillRef = useRef(null);
  const editorRef = useRef(null);

  const [courseTitle, setCourseTitle] = useState("");
  const [coursePrice, setCoursePrice] = useState("");
  const [discount, setDiscount] = useState("");
  const [courseThumbnail, setCourseThumbnail] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [chapters, setChapters] = useState([]);
  const [pdfs, setPdfs] = useState([]);
  const [showLecturePopup, setShowLecturePopup] = useState(false);
  const [showPdfPopup, setShowPdfPopup] = useState(false);
  const [currentChapterIndex, setCurrentChapterIndex] = useState(null);
  const [loading, setLoading] = useState(false);

  const [lectureDetails, setLectureDetails] = useState({
    lectureTitle: "",
    lectureDuration: "",
    lectureUrl: "",
    lecturePreviewFree: false,
  });
  const [lectureFile, setLectureFile] = useState(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadSource, setUploadSource] = useState("url"); // "url" or "upload"

  const [pdfDetails, setPdfDetails] = useState({
    pdfTitle: "",
    pdfUrl: "",
  });
  const [pdfFile, setPdfFile] = useState(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [pdfUploadSource, setPdfUploadSource] = useState("url"); // "url" or "upload"

  // Handle thumbnail file selection
  const handleThumbnailChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setThumbnailFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setThumbnailPreview(reader.result);
    };
    reader.readAsDataURL(file);

    // Upload immediately
    await uploadThumbnail(file);
  };

  // Upload thumbnail to server
  const uploadThumbnail = async (file) => {
    setUploadingThumbnail(true);
    try {
      const formData = new FormData();
      formData.append('thumbnail', file);

      const response = await api.post('/courses/upload-thumbnail', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setCourseThumbnail(response.data.data.fullUrl);
        toast.success('Thumbnail uploaded successfully!');
      }
    } catch (error) {
      console.error('Error uploading thumbnail:', error);
      toast.error('Failed to upload thumbnail');
      setThumbnailFile(null);
      setThumbnailPreview('');
    } finally {
      setUploadingThumbnail(false);
    }
  };

  // Upload video file
  const handleVideoFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/mkv', 'video/webm'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Please upload a valid video file (MP4, AVI, MOV, WMV, FLV, MKV, WebM)');
      return;
    }

    // Validate file size (500MB max)
    if (file.size > 500 * 1024 * 1024) {
      toast.error('Video file size must be less than 500MB');
      return;
    }

    setLectureFile(file);
    await uploadVideo(file);
  };

  const uploadVideo = async (file) => {
    setUploadingVideo(true);
    try {
      const formData = new FormData();
      formData.append('video', file);

      const response = await api.post('/courses/upload-video', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`Upload Progress: ${percentCompleted}%`);
        },
      });

      if (response.data.success) {
        setLectureDetails({...lectureDetails, lectureUrl: response.data.data.fullUrl});
        toast.success('Video uploaded successfully!');
      }
    } catch (error) {
      console.error('Error uploading video:', error);
      toast.error('Failed to upload video');
      setLectureFile(null);
    } finally {
      setUploadingVideo(false);
    }
  };

  // Upload PDF file
  const handlePdfFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (file.type !== 'application/pdf') {
      toast.error('Please upload a valid PDF file');
      return;
    }

    // Validate file size (50MB max)
    if (file.size > 50 * 1024 * 1024) {
      toast.error('PDF file size must be less than 50MB');
      return;
    }

    setPdfFile(file);
    await uploadPdf(file);
  };

  const uploadPdf = async (file) => {
    setUploadingPdf(true);
    try {
      const formData = new FormData();
      formData.append('pdf', file);

      const response = await api.post('/courses/upload-pdf', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`Upload Progress: ${percentCompleted}%`);
        },
      });

      if (response.data.success) {
        setPdfDetails({...pdfDetails, pdfUrl: response.data.data.fullUrl});
        toast.success('PDF uploaded successfully!');
      }
    } catch (error) {
      console.error('Error uploading PDF:', error);
      toast.error('Failed to upload PDF');
      setPdfFile(null);
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleAddChapter = () => {
    const title = prompt("Enter Chapter Name:");
    if (title && title.trim()) {
      setChapters([...chapters, {
        chapterTitle: title.trim(),
        chapterContent: [],
        collapsed: false,
      }]);
    }
  };

  const handleRemoveChapter = (index) => {
    if (window.confirm("Are you sure you want to delete this chapter?")) {
      setChapters(chapters.filter((_, i) => i !== index));
    }
  };

  const toggleChapter = (index) => {
    setChapters(
      chapters.map((c, i) =>
        i === index ? { ...c, collapsed: !c.collapsed } : c
      )
    );
  };

  const handleAddLecture = (chapterIndex) => {
    setCurrentChapterIndex(chapterIndex);
    setShowLecturePopup(true);
  };

  const handleRemoveLecture = (chapterIndex, lectureIndex) => {
    if (window.confirm("Are you sure you want to delete this lecture?")) {
      setChapters(
        chapters.map((chapter, i) => {
          if (i === chapterIndex) {
            return {
              ...chapter,
              chapterContent: chapter.chapterContent.filter((_, j) => j !== lectureIndex)
            };
          }
          return chapter;
        })
      );
    }
  };

  const addLecture = () => {
    if (!lectureDetails.lectureTitle || !lectureDetails.lectureUrl) {
      toast.error("Please fill in all required fields");
      return;
    }

    setChapters(
      chapters.map((chapter, i) => {
        if (i === currentChapterIndex) {
          return {
            ...chapter,
            chapterContent: [...chapter.chapterContent, {
              lectureTitle: lectureDetails.lectureTitle,
              lectureUrl: lectureDetails.lectureUrl,
              lectureDuration: parseInt(lectureDetails.lectureDuration) || 0,
              lecturePreviewFree: lectureDetails.lecturePreviewFree,
            }]
          };
        }
        return chapter;
      })
    );

    setShowLecturePopup(false);
    setLectureDetails({
      lectureTitle: "",
      lectureDuration: "",
      lectureUrl: "",
      lecturePreviewFree: false,
    });
    setLectureFile(null);
    setUploadSource("url");
  };

  const addPdf = () => {
    if (!pdfDetails.pdfTitle || !pdfDetails.pdfUrl) {
      toast.error("Please fill in PDF details");
      return;
    }

    setPdfs([...pdfs, {
      pdfTitle: pdfDetails.pdfTitle,
      pdfUrl: pdfDetails.pdfUrl,
    }]);

    setShowPdfPopup(false);
    setPdfDetails({ pdfTitle: "", pdfUrl: "" });
    setPdfFile(null);
    setPdfUploadSource("url");
  };

  const removePdf = (index) => {
    setPdfs(pdfs.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!courseTitle || !coursePrice || !courseThumbnail) {
      toast.error("Please fill in all required course details");
      return;
    }

    if (!quillRef.current) {
      toast.error("Please wait for editor to load");
      return;
    }

    const courseDescription = quillRef.current.root.innerHTML;

    if (!courseDescription || courseDescription === "<p><br></p>") {
      toast.error("Please add course description");
      return;
    }

    try {
      setLoading(true);

      // Create course
      const courseData = {
        courseTitle,
        courseDescription,
        coursePrice: parseFloat(coursePrice),
        discount: parseFloat(discount) || 0,
        courseThumbnail,
      };

      const response = await api.post("/courses/create", courseData);
      const courseId = response.data.data._id;

      // Add chapters and lectures
      for (let i = 0; i < chapters.length; i++) {
        const chapter = chapters[i];
        
        // Add chapter
        const chapterResponse = await api.post("/courses/add-chapter", {
          courseId,
          chapterTitle: chapter.chapterTitle,
        });

        // Add lectures to this chapter
        for (const lecture of chapter.chapterContent) {
          await api.post("/courses/add-lecture", {
            courseId,
            chapterIndex: i,
            lectureTitle: lecture.lectureTitle,
            lectureUrl: lecture.lectureUrl,
            lectureDuration: lecture.lectureDuration,
            lecturePreviewFree: lecture.lecturePreviewFree,
          });
        }
      }

      // Add PDFs
      for (const pdf of pdfs) {
        await api.post("/courses/add-pdf", {
          courseId,
          pdfTitle: pdf.pdfTitle,
          pdfUrl: pdf.pdfUrl,
        });
      }

      toast.success("Course created successfully!");
      navigate("/educator/my-courses");
    } catch (error) {
      console.error("Error creating course:", error);
      toast.error(error.response?.data?.message || "Failed to create course");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    const initQuill = async () => {
      if (!quillRef.current && editorRef.current && typeof window !== "undefined") {
        const QuillModule = await import("quill");
        await import("quill/dist/quill.snow.css");
        if (!mounted) return;
        
        // Initialize Quill with more toolbar options
        quillRef.current = new QuillModule.default(editorRef.current, {
          theme: "snow",
          placeholder: "Write course description here...",
          modules: {
            toolbar: [
              [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
              ['bold', 'italic', 'underline', 'strike'],
              [{ 'list': 'ordered'}, { 'list': 'bullet' }],
              [{ 'indent': '-1'}, { 'indent': '+1' }],
              [{ 'color': [] }, { 'background': [] }],
              [{ 'align': [] }],
              ['link', 'image'],
              ['clean']
            ]
          }
        });
      }
    };

    initQuill();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen overflow-auto md:p-8 p-4">
      <h1 className="text-2xl font-semibold mb-6">Add New Course</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-4xl">
        {/* Basic Course Info */}
        <div className="bg-white border rounded-lg p-6 space-y-4">
          <h2 className="text-lg font-medium">Course Information</h2>
          
          <div>
            <label className="block text-sm font-medium mb-1">Course Title *</label>
            <input
              type="text"
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              className="w-full border rounded px-3 py-2"
              placeholder="e.g., Complete Web Development"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Course Description *</label>
            <div ref={editorRef} className="bg-white border rounded" style={{ minHeight: "200px" }} />
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Price ($) *</label>
              <input
                type="number"
                value={coursePrice}
                onChange={(e) => setCoursePrice(e.target.value)}
                className="w-full border rounded px-3 py-2"
                placeholder="49.99"
                required
                min="0"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Discount (%)</label>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full border rounded px-3 py-2"
                placeholder="10"
                min="0"
                max="100"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Course Thumbnail *</label>
            <div className="space-y-3">
              {/* Thumbnail Preview */}
              {thumbnailPreview && (
                <div className="relative w-full h-48 border rounded overflow-hidden">
                  <img 
                    src={thumbnailPreview} 
                    alt="Thumbnail preview" 
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setThumbnailFile(null);
                      setThumbnailPreview('');
                      setCourseThumbnail('');
                    }}
                    className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                  >
                    <img src={assets.cross_icon} alt="Remove" className="w-4 h-4 invert" />
                  </button>
                </div>
              )}

              {/* Upload Button */}
              <div className="flex items-center gap-3">
                <label className="flex-1 cursor-pointer">
                  <div className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-blue-500 hover:bg-blue-50 transition">
                    <img src={assets.upload_area} alt="Upload" className="w-6 h-6" />
                    <span className="text-sm text-gray-600">
                      {uploadingThumbnail ? 'Uploading...' : 'Click to upload thumbnail'}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailChange}
                    className="hidden"
                    disabled={uploadingThumbnail}
                  />
                </label>
              </div>
              
              <p className="text-xs text-gray-500">
                Recommended: 1280x720px or 16:9 ratio. Max 5MB. Formats: JPG, PNG, GIF, WebP
              </p>
            </div>
          </div>
        </div>

        {/* Chapters & Lectures */}
        <div className="bg-white border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">Course Content</h2>
            <button
              type="button"
              onClick={handleAddChapter}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              <img src={assets.add_icon} alt="" className="w-4 h-4 invert" />
              Add Chapter
            </button>
          </div>

          {chapters.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No chapters added yet</p>
          ) : (
            <div className="space-y-3">
              {chapters.map((chapter, chapterIndex) => (
                <div key={chapterIndex} className="border rounded-lg">
                  <div className="flex items-center justify-between p-4 bg-gray-50">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => toggleChapter(chapterIndex)}>
                      <img
                        src={assets.down_arrow_icon}
                        alt=""
                        className={`w-4 h-4 transition-transform ${chapter.collapsed ? "" : "rotate-180"}`}
                      />
                      <span className="font-medium">{chapter.chapterTitle}</span>
                      <span className="text-sm text-gray-500">({chapter.chapterContent.length} lectures)</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddLecture(chapterIndex)}
                        className="text-blue-600 text-sm hover:underline"
                      >
                        Add Lecture
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveChapter(chapterIndex)}
                        className="text-red-600 text-sm hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {!chapter.collapsed && (
                    <div className="p-4 space-y-2">
                      {chapter.chapterContent.length === 0 ? (
                        <p className="text-gray-500 text-sm">No lectures added</p>
                      ) : (
                        chapter.chapterContent.map((lecture, lectureIndex) => (
                          <div key={lectureIndex} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                            <div className="flex items-center gap-3">
                              <img src={assets.play_icon} alt="" className="w-4 h-4" />
                              <div>
                                <p className="text-sm font-medium">{lecture.lectureTitle}</p>
                                <p className="text-xs text-gray-500">
                                  {lecture.lectureDuration} min
                                  {lecture.lecturePreviewFree && " • Free Preview"}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveLecture(chapterIndex, lectureIndex)}
                              className="text-red-600 text-xs hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* PDFs */}
        <div className="bg-white border rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">Course PDFs</h2>
            <button
              type="button"
              onClick={() => setShowPdfPopup(true)}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              <img src={assets.add_icon} alt="" className="w-4 h-4 invert" />
              Add PDF
            </button>
          </div>

          {pdfs.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No PDFs added yet</p>
          ) : (
            <div className="space-y-2">
              {pdfs.map((pdf, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium">{pdf.pdfTitle}</p>
                    <p className="text-sm text-gray-500">{pdf.pdfUrl}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removePdf(index)}
                    className="text-red-600 text-sm hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
        >
          {loading ? "Creating Course..." : "Create Course"}
        </button>
      </form>

      {/* Lecture Popup */}
      {showLecturePopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Add Lecture</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Lecture Title *</label>
                <input
                  type="text"
                  value={lectureDetails.lectureTitle}
                  onChange={(e) => setLectureDetails({...lectureDetails, lectureTitle: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Introduction to React"
                />
              </div>

              {/* Upload Source Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">Video Source *</label>
                <div className="flex gap-4 mb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="uploadSource"
                      checked={uploadSource === "url"}
                      onChange={() => {
                        setUploadSource("url");
                        setLectureFile(null);
                      }}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">URL (YouTube)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="uploadSource"
                      checked={uploadSource === "upload"}
                      onChange={() => {
                        setUploadSource("upload");
                        setLectureDetails({...lectureDetails, lectureUrl: ""});
                      }}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">Upload Video</span>
                  </label>
                </div>

                {uploadSource === "url" ? (
                  <input
                    type="url"
                    value={lectureDetails.lectureUrl}
                    onChange={(e) => setLectureDetails({...lectureDetails, lectureUrl: e.target.value})}
                    className="w-full border rounded px-3 py-2"
                    placeholder="https://www.youtube.com/watch?v=..."
                  />
                ) : (
                  <div className="space-y-2">
                    <label className="flex-1 cursor-pointer block">
                      <div className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-blue-500 hover:bg-blue-50 transition">
                        <img src={assets.upload_area} alt="Upload" className="w-6 h-6" />
                        <span className="text-sm text-gray-600">
                          {uploadingVideo ? 'Uploading video...' : lectureFile ? lectureFile.name : 'Click to upload video'}
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="video/mp4,video/avi,video/mov,video/wmv,video/flv,video/mkv,video/webm"
                        onChange={handleVideoFileChange}
                        className="hidden"
                        disabled={uploadingVideo}
                      />
                    </label>
                    <p className="text-xs text-gray-500">
                      Max 500MB. Formats: MP4, AVI, MOV, WMV, FLV, MKV, WebM
                    </p>
                    {lectureDetails.lectureUrl && (
                      <div className="flex items-center gap-2 text-green-600 text-sm">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Video uploaded successfully
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Duration (minutes)</label>
                <input
                  type="number"
                  value={lectureDetails.lectureDuration}
                  onChange={(e) => setLectureDetails({...lectureDetails, lectureDuration: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  placeholder="15"
                  min="0"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="preview"
                  checked={lectureDetails.lecturePreviewFree}
                  onChange={(e) => setLectureDetails({...lectureDetails, lecturePreviewFree: e.target.checked})}
                />
                <label htmlFor="preview" className="text-sm">Free Preview</label>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                type="button"
                onClick={addLecture}
                disabled={uploadingVideo}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Add Lecture
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowLecturePopup(false);
                  setLectureDetails({
                    lectureTitle: "",
                    lectureDuration: "",
                    lectureUrl: "",
                    lecturePreviewFree: false,
                  });
                  setLectureFile(null);
                  setUploadSource("url");
                }}
                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF Popup */}
      {showPdfPopup && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Add PDF</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">PDF Title *</label>
                <input
                  type="text"
                  value={pdfDetails.pdfTitle}
                  onChange={(e) => setPdfDetails({...pdfDetails, pdfTitle: e.target.value})}
                  className="w-full border rounded px-3 py-2"
                  placeholder="Course Materials"
                />
              </div>

              {/* PDF Source Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">PDF Source *</label>
                <div className="flex gap-4 mb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="pdfUploadSource"
                      checked={pdfUploadSource === "url"}
                      onChange={() => {
                        setPdfUploadSource("url");
                        setPdfFile(null);
                      }}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">URL</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="pdfUploadSource"
                      checked={pdfUploadSource === "upload"}
                      onChange={() => {
                        setPdfUploadSource("upload");
                        setPdfDetails({...pdfDetails, pdfUrl: ""});
                      }}
                      className="w-4 h-4"
                    />
                    <span className="text-sm">Upload PDF</span>
                  </label>
                </div>

                {pdfUploadSource === "url" ? (
                  <input
                    type="url"
                    value={pdfDetails.pdfUrl}
                    onChange={(e) => setPdfDetails({...pdfDetails, pdfUrl: e.target.value})}
                    className="w-full border rounded px-3 py-2"
                    placeholder="/docs/material.pdf"
                  />
                ) : (
                  <div className="space-y-2">
                    <label className="flex-1 cursor-pointer block">
                      <div className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-green-500 hover:bg-green-50 transition">
                        <img src={assets.upload_area} alt="Upload" className="w-6 h-6" />
                        <span className="text-sm text-gray-600">
                          {uploadingPdf ? 'Uploading PDF...' : pdfFile ? pdfFile.name : 'Click to upload PDF'}
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handlePdfFileChange}
                        className="hidden"
                        disabled={uploadingPdf}
                      />
                    </label>
                    <p className="text-xs text-gray-500">
                      Max 50MB. Format: PDF
                    </p>
                    {pdfDetails.pdfUrl && (
                      <div className="flex items-center gap-2 text-green-600 text-sm">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        PDF uploaded successfully
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                type="button"
                onClick={addPdf}
                disabled={uploadingPdf}
                className="flex-1 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Add PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowPdfPopup(false);
                  setPdfDetails({ pdfTitle: "", pdfUrl: "" });
                  setPdfFile(null);
                  setPdfUploadSource("url");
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

export default AddCourses;
