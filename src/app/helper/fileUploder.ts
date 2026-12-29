import { memoryStorage } from 'multer';
import streamifier from 'streamifier';
import { v2 as cloudinary } from 'cloudinary';
import config from '../config';
import { HttpException } from '@nestjs/common';

cloudinary.config({
  cloud_name: config.cloudinary.name,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

const MAX_UPLOAD_BYTES = config.uploadMaxBytes;
const MAX_UPLOAD_MB = Math.round(MAX_UPLOAD_BYTES / 1024 / 1024);

const uploadConfig = {
  storage: memoryStorage(),
  limits: {
    fileSize: MAX_UPLOAD_BYTES, // UPLOAD_MAX_MB (default 100 MB)
  },
};

// Cloudinary rejects with a plain object ({ message, http_code }), which the
// global filter logs as "[object Object]". Turn it into a readable HTTP error.
const cloudinaryError = (error: unknown): HttpException => {
  const e = (error || {}) as {
    message?: string;
    http_code?: number;
    code?: string;
  };
  const message = e.message || e.code || 'Media upload failed';
  const status =
    e.http_code && e.http_code >= 400 && e.http_code < 500 ? 400 : 502;
  return new HttpException(`Media upload failed: ${message}`, status);
};

const uploadToCloudinary = async (
  file: Express.Multer.File,
): Promise<{ url: string; public_id: string }> => {
  if (!file) throw new HttpException('No file provided', 400);
  return new Promise((resolve, reject) => {
    // Chunked upload: large images/videos are sent in 6 MB parts, so a big
    // file no longer drops the socket mid-write (ECONNRESET).
    const uploadStream = cloudinary.uploader.upload_chunked_stream(
      {
        folder: 'healthcare_app',
        resource_type: 'auto',
        chunk_size: 6 * 1024 * 1024,
        timeout: 10 * 60 * 1000,
      },
      (error, result) => {
        if (error) return reject(cloudinaryError(error));

        if (!result) {
          return reject(new HttpException('Media upload failed', 502));
        }
        resolve({
          url: result.secure_url,
          public_id: result.public_id,
        });
      },
    );
    const source = streamifier.createReadStream(file.buffer);
    source.on('error', (err) => reject(cloudinaryError(err)));
    source.pipe(uploadStream);
  });
};

const deleteFromCloudinary = async (public_id: string): Promise<void> => {
  if (!public_id) return;
  try {
    await cloudinary.uploader.destroy(public_id);
  } catch (error) {
    console.error('Cloudinary delete failed:', error);
  }
};

// Our own public_id for a delivery URL, or null for images hosted elsewhere.
const publicIdFromUrl = (url?: string | null): string | null => {
  const match =
    /^https:\/\/res\.cloudinary\.com\/([^/]+)\/image\/upload\/(?:v\d+\/)?(healthcare_app\/[\w-]+)\.\w+$/.exec(
      url || '',
    );
  return match && match[1] === config.cloudinary.name ? match[2] : null;
};

// Unlike deleteFromCloudinary this reports failure, so an account deletion can
// stop and be retried instead of silently leaving a personal photo behind.
const destroyImage = async (public_id: string): Promise<void> => {
  let result: { result?: string };
  try {
    result = (await cloudinary.uploader.destroy(public_id, {
      invalidate: true,
    })) as { result?: string };
  } catch (error) {
    throw cloudinaryError(error);
  }
  if (!['ok', 'not found'].includes(result?.result || ''))
    throw new HttpException('Stored photo could not be deleted', 502);
};

export const fileUpload = {
  publicIdFromUrl,
  destroyImage,
  uploadToCloudinary,
  deleteFromCloudinary,
  uploadConfig,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_MB,
};
