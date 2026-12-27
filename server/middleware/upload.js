const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const sharp = require('sharp');

const UPLOAD_ROOT = path.join(__dirname, '..', 'uploads');
const IMAGES_DIR = path.join(UPLOAD_ROOT, 'images');
const DOCS_DIR = path.join(UPLOAD_ROOT, 'docs');

fs.mkdirSync(IMAGES_DIR, { recursive: true });
fs.mkdirSync(DOCS_DIR, { recursive: true });

const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const DOC_MIMES = new Set(['application/pdf']);
const TARGET_MAX_BYTES = 150 * 1024; // 150KB for low-bandwidth 4G optimization
const DEFAULT_MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB max raw upload

const storage = multer.memoryStorage();

function createUploader(maxFileSize = DEFAULT_MAX_FILE_SIZE) {
  return multer({
    storage,
    limits: { fileSize: maxFileSize },
    fileFilter: (_req, file, cb) => {
      if (IMAGE_MIMES.has(file.mimetype) || DOC_MIMES.has(file.mimetype)) {
        return cb(null, true);
      }
      return cb(new Error('Unsupported file type. Only JPG, PNG, WebP images and PDF documents are allowed.'));
    },
  });
}

/**
 * Validates file magic bytes against declared MIME type to prevent spoofed uploads.
 */
function hasValidMagicBytes(buffer, mimetype) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) {
    return false;
  }

  if (mimetype === 'application/pdf') {
    return (
      buffer.length >= 5 &&
      buffer[0] === 0x25 && // %
      buffer[1] === 0x50 && // P
      buffer[2] === 0x44 && // D
      buffer[3] === 0x46 && // F
      buffer[4] === 0x2d    // -
    );
  }

  if (mimetype === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimetype === 'image/png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mimetype === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    );
  }

  if (mimetype === 'image/gif') {
    if (buffer.length < 6) return false;
    const header = buffer.toString('ascii', 0, 6);
    return header === 'GIF87a' || header === 'GIF89a';
  }

  return false;
}

/**
 * Safely deletes a previously uploaded file inside uploads/images or uploads/docs.
 * Uses path.basename to prevent path traversal.
 */
function unlinkUploadedFile(fileUrl) {
  if (!fileUrl || typeof fileUrl !== 'string') return;

  let targetDir = null;
  if (fileUrl.startsWith('/uploads/images/')) {
    targetDir = IMAGES_DIR;
  } else if (fileUrl.startsWith('/uploads/docs/')) {
    targetDir = DOCS_DIR;
  }
  if (!targetDir) return;

  const safeName = path.basename(fileUrl);
  if (!safeName || safeName === '.' || safeName === '..') return;

  const filePath = path.join(targetDir, safeName);
  fs.promises.unlink(filePath).catch(() => {});
}

/**
 * Compresses an image buffer to WebP under 150KB using sharp.
 */
async function compressImageToWebP(buffer) {
  const qualities = [80, 68, 56, 45];
  for (const quality of qualities) {
    const out = await sharp(buffer)
      .rotate()
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality })
      .toBuffer();
    if (out.length <= TARGET_MAX_BYTES) {
      return out;
    }
  }

  // Fallback smaller width for very dense images
  return sharp(buffer)
    .rotate()
    .resize({ width: 800, withoutEnlargement: true })
    .webp({ quality: 50 })
    .toBuffer();
}

/**
 * Express middleware that processes req.file if present:
 * - Images are compressed via sharp (<150KB WebP) and saved to /uploads/images/
 * - PDFs are saved to /uploads/docs/
 * Sets req.uploadedFileUrl on success.
 */
async function processUploadedMedia(req, res, next) {
  if (!req.file) {
    return next();
  }

  try {
    if (!hasValidMagicBytes(req.file.buffer, req.file.mimetype)) {
      return res.status(400).json({ error: 'Uploaded file content does not match its declared file type.' });
    }

    const id = crypto.randomBytes(8).toString('hex');
    const stamp = Date.now();

    if (IMAGE_MIMES.has(req.file.mimetype)) {
      const compressed = await compressImageToWebP(req.file.buffer);
      const filename = `img-${stamp}-${id}.webp`;
      await fs.promises.writeFile(path.join(IMAGES_DIR, filename), compressed);
      req.uploadedFileUrl = `/uploads/images/${filename}`;
      return next();
    }

    if (DOC_MIMES.has(req.file.mimetype)) {
      const filename = `doc-${stamp}-${id}.pdf`;
      await fs.promises.writeFile(path.join(DOCS_DIR, filename), req.file.buffer);
      req.uploadedFileUrl = `/uploads/docs/${filename}`;
      return next();
    }

    return res.status(400).json({ error: 'Unsupported file type.' });
  } catch (err) {
    console.error('Upload processing error:', err);
    return res.status(500).json({ error: 'Failed to process uploaded file.' });
  }
}

/**
 * Multer wrapper that handles single(fieldName) errors cleanly as 400 JSON.
 */
function handleSingleFile(fieldName = 'file', options = {}) {
  const maxFileSize = options.maxFileSize || DEFAULT_MAX_FILE_SIZE;
  const single = createUploader(maxFileSize).single(fieldName);
  return (req, res, next) => {
    single(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'File upload error.' });
      }
      return processUploadedMedia(req, res, next);
    });
  };
}

module.exports = {
  handleSingleFile,
  compressImageToWebP,
  hasValidMagicBytes,
  unlinkUploadedFile,
};
