const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { HttpError } = require('../utils/http');

const PUBLIC_DIR = path.join(__dirname, '..', 'uploads');
const PRIVATE_DIR = path.join(__dirname, '..', 'private_uploads');
const MAX_BYTES = 3 * 1024 * 1024;

const multerUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_BYTES, files: 1 } });

// Check the real file signature, not the name or the browser-supplied type.
function imageExtension(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

const upload = (field) => (req, res, next) =>
  multerUpload.single(field)(req, res, (err) => {
    if (!err) {
      if (req.file && !imageExtension(req.file.buffer)) return next(new HttpError(400, 'Upload a JPG, PNG or WEBP image'));
      return next();
    }
    return next(new HttpError(400, err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 3 MB or smaller' : 'Image upload failed'));
  });

const fileName = (file) => `${crypto.randomUUID()}.${imageExtension(file.buffer)}`;

async function writeTo(dir, file) {
  const name = fileName(file);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), file.buffer);
  return name;
}

// Item/report photos: Cloudinary when configured, otherwise local disk.
async function savePublicImage(file) {
  if (!file) return '';
  if (!process.env.CLOUDINARY_CLOUD_NAME) return `/uploads/${await writeTo(PUBLIC_DIR, file)}`;
  const { v2: cloudinary } = require('cloudinary');
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: 'lost-found' }, (err, result) => (err ? reject(new HttpError(502, 'Image upload failed')) : resolve(result.secure_url)))
      .end(file.buffer);
  });
}

// Ownership proof is always kept on the server, outside any public folder.
const savePrivateImage = async (file) => (file ? writeTo(PRIVATE_DIR, file) : '');

module.exports = { upload, savePublicImage, savePrivateImage, imageExtension, PUBLIC_DIR, PRIVATE_DIR };
