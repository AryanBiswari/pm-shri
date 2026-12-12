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

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max raw upload
  fileFilter: (_req, file, cb) => {
    if (IMAGE_MIMES.has(file.mimetype) || DOC_MIMES.has(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error('Unsupported file type. Only JPG, PNG, WebP images and PDF documents are allowed.'));
  },
});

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
 * Multer wrapper that handles single('file') errors cleanly as 400 JSON.
 */
function handleSingleFile(fieldName = 'file') {
  const single = upload.single(fieldName);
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
};
