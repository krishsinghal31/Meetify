import multer from 'multer';
import cloudinary from '../config/cloudinary.js';

const storage = multer.memoryStorage();

const imageFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  allowed.includes(file.mimetype)
    ? cb(null, true)
    : cb(new Error('Only image files are allowed'), false);
};

const fileFilter = (req, file, cb) => {
  const allowed = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain',
    'application/zip',
  ];
  allowed.includes(file.mimetype)
    ? cb(null, true)
    : cb(new Error('File type not allowed'), false);
};

const videoFilter = (req, file, cb) => {
  const allowed = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
  allowed.includes(file.mimetype)
    ? cb(null, true)
    : cb(new Error('Only video files are allowed'), false);
};

export const uploadVideo = multer({
  storage,
  fileFilter: videoFilter,
  limits: { fileSize: 500 * 1024 * 1024 },  // 500MB for recordings
});

export const uploadImage = multer({ storage, fileFilter: imageFilter, limits: { fileSize: 5 * 1024 * 1024 } });
export const uploadFile  = multer({ storage, fileFilter: fileFilter,  limits: { fileSize: 10 * 1024 * 1024 } });


export const uploadToCloudinary = (buffer, folder, resourceType = 'auto') => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { folder: `Meetify/${folder}`, resource_type: resourceType },
      (error, result) => error ? reject(error) : resolve(result)
    ).end(buffer);  
  });
};