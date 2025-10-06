import sharp from "sharp";
import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import {
  minioClient,
  BUCKET_NAME,
  AVATAR_PATH,
} from "../../configs/minio.config.js";
import path from "path";
import { randomUUID } from "crypto";

export class AvatarService {
  /**
   * Process and upload avatar
   * @param {Buffer} fileBuffer - Original file buffer
   * @param {string} userId - User ID
   * @param {string} originalName - Original filename
   * @returns {Promise<string>} - Public URL of uploaded avatar
   */
  static async uploadAvatar(fileBuffer, userId, originalName) {
    try {
      // 1. Validate file type
      const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
      ];
      const fileType = await this.getFileType(fileBuffer);

      if (!allowedTypes.includes(fileType)) {
        throw new Error(
          "Invalid file type. Only JPEG, PNG, and WebP are allowed."
        );
      }

      // 2. Process image with Sharp
      const processedBuffer = await sharp(fileBuffer)
        .resize(400, 400, {
          fit: "cover",
          position: "center",
        })
        .webp({
          quality: 85,
          effort: 6,
        })
        .toBuffer();

      // 3. Generate filename
      const timestamp = Date.now();
      const uniqueId = randomUUID().slice(0, 8);
      const filename = `avatar-${timestamp}-${uniqueId}.webp`;
      const key = `${AVATAR_PATH}/${userId}/${filename}`;

      // 4. Upload to Minio
      const uploadCommand = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        Body: processedBuffer,
        ContentType: "image/webp",
        CacheControl: "max-age=31536000", // 1 year cache
        Metadata: {
          userId: userId,
          originalName: originalName,
          uploadedAt: new Date().toISOString(),
        },
      });

      await minioClient.send(uploadCommand);

      // 5. Generate public URL
      const publicUrl = await this.generatePublicUrl(key);

      return {
        url: publicUrl,
        key: key,
        filename: filename,
        size: processedBuffer.length,
      };
    } catch (error) {
      console.error("Avatar upload error:", error);
      throw new Error(`Avatar upload failed: ${error.message}`);
    }
  }

  /**
   * Generate public URL for avatar
   * @param {string} key - S3 object key
   * @returns {Promise<string>} - Signed URL
   */
  static async generatePublicUrl(key) {
    try {
      const command = new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      });

      // Generate signed URL valid for 1 year
      const signedUrl = await getSignedUrl(minioClient, command, {
        expiresIn: 31536000, // 1 year
      });

      return signedUrl;
    } catch (error) {
      console.error("Failed to generate public URL:", error);
      throw new Error("Failed to generate avatar URL");
    }
  }

  /**
   * Delete old avatar
   * @param {string} key - S3 object key to delete
   */
  static async deleteAvatar(key) {
    try {
      const deleteCommand = new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      });

      await minioClient.send(deleteCommand);
      console.log(`Deleted avatar: ${key}`);
    } catch (error) {
      console.error("Failed to delete avatar:", error);
      // Don't throw error for delete failures
    }
  }

  /**
   * Detect file type from buffer
   * @param {Buffer} buffer - File buffer
   * @returns {Promise<string>} - MIME type
   */
  static async getFileType(buffer) {
    try {
      const metadata = await sharp(buffer).metadata();
      return `image/${metadata.format}`;
    } catch (error) {
      throw new Error("Invalid image file");
    }
  }

  /**
   * Validate file size
   * @param {number} size - File size in bytes
   * @param {number} maxSize - Max size in MB (default: 5MB)
   */
  static validateFileSize(size, maxSize = 5) {
    const maxSizeBytes = maxSize * 1024 * 1024;
    if (size > maxSizeBytes) {
      throw new Error(`File too large. Maximum size is ${maxSize}MB`);
    }
  }
}
