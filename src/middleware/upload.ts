import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';

/**
 * Single multer instance used across all routes.
 * Files are held in memory and streamed straight to Cloudinary — nothing
 * ever touches the local filesystem.
 */
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only image files are allowed'));
  },
});

/**
 * Upload a file buffer to Cloudinary and return the public secure_url.
 *
 * @param buffer  - The raw file buffer from multer (req.file.buffer)
 * @param folder  - Cloudinary folder path, e.g. 'acsp/profiles'
 */
export const uploadToCloudinary = (buffer: Buffer, folder: string): Promise<string> =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder }, (err, result) => {
        if (err || !result) return reject(err ?? new Error('Cloudinary upload failed'));
        resolve(result.secure_url);
      })
      .end(buffer);
});