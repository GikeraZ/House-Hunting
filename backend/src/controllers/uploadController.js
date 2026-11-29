import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { appConfig } from '../config/index.js';
import { supabase, storageConfigured, supabaseConfig } from '../config/supabase.js';
import { AppError, catchAsync } from '../middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const uploadDir = isServerless
  ? path.join('/tmp', 'househunting-uploads')
  : path.join(__dirname, '../../uploads');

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

const extensionFor = (file) => {
  const extension = path.extname(file.originalname).toLowerCase();
  if (extension) return extension;
  const subtype = file.mimetype.split('/')[1];
  return subtype ? `.${subtype.replace('jpeg', 'jpg')}` : '.jpg';
};

export const handleImageUpload = catchAsync(async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return next(new AppError('No images uploaded', 400));
  }

  const images = [];

  for (const file of req.files) {
    const filename = `${randomUUID()}${extensionFor(file)}`;

    if (storageConfigured) {
      const objectPath = `properties/${filename}`;
      const { error } = await supabase.storage
        .from(supabaseConfig.bucket)
        .upload(objectPath, file.buffer, {
          contentType: file.mimetype,
          upsert: false
        });

      if (error) {
        return next(new AppError(error.message || 'Image upload failed', 500));
      }

      const { data } = supabase.storage
        .from(supabaseConfig.bucket)
        .getPublicUrl(objectPath);

      images.push({
        url: data.publicUrl,
        publicId: objectPath,
        altText: file.originalname
      });
    } else {
      if (appConfig.nodeEnv === 'production') {
        return next(new AppError('Supabase Storage is not configured', 500));
      }

      fs.mkdirSync(uploadDir, { recursive: true });
      fs.writeFileSync(path.join(uploadDir, filename), file.buffer);

      images.push({
        url: `${req.protocol}://${req.get('host')}/uploads/${filename}`,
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
