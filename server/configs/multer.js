import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create upload directories if they don't exist
const createUploadDirs = () => {
    const dirs = [
        path.join(__dirname, "../uploads/thumbnails"),
        path.join(__dirname, "../uploads/videos"),
        path.join(__dirname, "../uploads/pdfs"),
    ];
    
    dirs.forEach(dir => {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    });
};

createUploadDirs();

// Configure storage for thumbnails
const thumbnailStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "../uploads/thumbnails"));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        const nameWithoutExt = path.basename(file.originalname, ext);
        cb(null, nameWithoutExt + "-" + uniqueSuffix + ext);
    },
});

// Configure storage for videos
const videoStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "../uploads/videos"));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        const nameWithoutExt = path.basename(file.originalname, ext);
        cb(null, nameWithoutExt + "-" + uniqueSuffix + ext);
    },
});

// Configure storage for PDFs
const pdfStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "../uploads/pdfs"));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        const nameWithoutExt = path.basename(file.originalname, ext);
        cb(null, nameWithoutExt + "-" + uniqueSuffix + ext);
    },
});

// File filter for images
const imageFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(
        path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error("Only image files are allowed (jpeg, jpg, png, gif, webp)"));
    }
};

// File filter for videos
const videoFilter = (req, file, cb) => {
    const allowedTypes = /mp4|avi|mov|wmv|flv|mkv|webm/;
    const extname = allowedTypes.test(
        path.extname(file.originalname).toLowerCase()
    );
    const mimetype = file.mimetype.startsWith('video/');

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error("Only video files are allowed"));
    }
};

// File filter for PDFs
const pdfFilter = (req, file, cb) => {
    const extname = path.extname(file.originalname).toLowerCase() === '.pdf';
    const mimetype = file.mimetype === 'application/pdf';

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error("Only PDF files are allowed"));
    }
};

// Multer upload configurations
const uploadThumbnail = multer({
    storage: thumbnailStorage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
    },
    fileFilter: imageFilter,
});

const uploadVideo = multer({
    storage: videoStorage,
    limits: {
        fileSize: 500 * 1024 * 1024, // 500MB
    },
    fileFilter: videoFilter,
});

const uploadPDF = multer({
    storage: pdfStorage,
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB
    },
    fileFilter: pdfFilter,
});

// Default export for backward compatibility
export default uploadThumbnail;

export { uploadThumbnail, uploadVideo, uploadPDF };
