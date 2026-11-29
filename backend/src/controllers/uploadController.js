import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { v2 as cloudinary } from 'cloudinary';
import { cloudinaryConfig } from '../config/index.js';
import { AppError, catchAsync } from '../middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '../../uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 10
  },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new AppError('Only image files are allowed', 400));
    }
    cb(null, true);
  }
});

export const uploadImages = upload.array('images', 10);

const isConfigured = (value) =>
  Boolean(value && !/^(your[_-]|change[_-]?me|replace[_-]?me|placeholder)/i.test(value));

export const handleImageUpload = catchAsync(async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next(new AppError('No images uploaded', 400));
  }

  const useCloudinary = [
    cloudinaryConfig.cloudName,
    cloudinaryConfig.apiKey,
    cloudinaryConfig.apiSecret
  ].every(isConfigured);

  if (useCloudinary) {
    cloudinary.config({
      cloud_name: cloudinaryConfig.cloudName,
      api_key: cloudinaryConfig.apiKey,
      api_secret: cloudinaryConfig.apiSecret
    });
  }

  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const images = [];

  for (const file of req.files) {
    if (useCloudinary) {
      const uploaded = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'househunting/properties', resource_type: 'image' },
          (error, result) => (error ? reject(error) : resolve(result))
        );
        stream.end(file.buffer);
      });

      images.push({
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        altText: file.originalname
      });
    } else {
      const extension = path.extname(file.originalname).toLowerCase() || '.jpg';
      const filename = `${randomUUID()}${extension}`;
      fs.writeFileSync(path.join(uploadDir, filename), file.buffer);

      images.push({
        url: `${baseUrl}/uploads/${filename}`,
        publicId: null,
        altText: file.originalname
      });
    }
  }

  res.json({
    success: true,
    data: { images }
  });
});
