import multer from 'multer';
import { randomUUID } from 'node:crypto';
import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';

const storage = multer.memoryStorage();
const extensions = { 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp', 'application/pdf': 'pdf' };

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(ApiError.badRequest('File type not allowed. Accepted: JPEG, PNG, GIF, WebP, PDF'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 },
});

export const uploadSingle = (fieldName) => upload.single(fieldName);

export const handleUpload = async (req, res, next) => {
  try {
    if (!req.file) throw ApiError.badRequest('No file uploaded');
    const filename = `${randomUUID()}.${extensions[req.file.mimetype]}`;
    await prisma.storedFile.create({ data: {
      filename, data: req.file.buffer, mimeType: req.file.mimetype,
    } });
    return ApiResponse.created(res, {
      url: `/uploads/${filename}`,
      filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
    }, 'File uploaded');
  } catch (error) {
    next(error);
  }
};

export const getUpload = async (req, res, next) => {
  try {
    const file = await prisma.storedFile.findUnique({ where: { filename: req.params.filename } });
    if (!file) return next(); // Continue to legacy disk uploads, if present.
    res.set('Cache-Control', 'public, max-age=604800, immutable');
    res.type(file.mimeType).send(Buffer.from(file.data));
  } catch (error) {
    next(error);
  }
};
