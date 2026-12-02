import express from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { protect } from '../middleware/authMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.join(__dirname, '..', 'uploads');

const router = express.Router();

// Configure Multer with memory storage (up to 8 images, 5MB each)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: 8,
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPG, PNG, WEBP, GIF) are allowed'));
    }
  }
});

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function uploadBufferToCloudinary(buffer, originalName) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'travelnest/listings',
        resource_type: 'image',
        transformation: [{ width: 1600, height: 1200, crop: 'limit', quality: 'auto' }]
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

function saveLocallyOrDataUrl(file, req) {
  // On Vercel serverless (read-only filesystem outside /tmp), return a compressed data URL
  if (process.env.VERCEL) {
    const base64 = file.buffer.toString('base64');
    return `data:${file.mimetype};base64,${base64}`;
  }

  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const ext = path.extname(file.originalname || '.jpg') || '.jpg';
  const safeName = `prop-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  const fullPath = path.join(uploadsDir, safeName);
  fs.writeFileSync(fullPath, file.buffer);

  const protocol = req.protocol || 'http';
  const host = req.get('host') || `localhost:${process.env.PORT || 5000}`;
  return `${protocol}://${host}/uploads/${safeName}`;
}

// @desc    Upload up to 8 property images to Cloudinary (or local storage fallback)
// @route   POST /api/upload
// @access  Private
router.post('/', protect, (req, res) => {
  upload.array('images', 8)(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message || 'Image upload failed' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please select at least one image to upload' });
    }

    try {
      const useCloudinary = isCloudinaryConfigured();
      const urls = [];

      for (const file of req.files) {
        if (useCloudinary) {
          const secureUrl = await uploadBufferToCloudinary(file.buffer, file.originalname);
          urls.push(secureUrl);
        } else {
          const localUrl = saveLocallyOrDataUrl(file, req);
          urls.push(localUrl);
        }
      }

      res.status(201).json({
        urls,
        count: urls.length,
        storage: useCloudinary ? 'cloudinary' : 'local'
      });
    } catch (uploadErr) {
      console.error('Upload processing error:', uploadErr);
      res.status(500).json({ message: 'Failed to process uploaded images' });
    }
  });
});

export default router;
