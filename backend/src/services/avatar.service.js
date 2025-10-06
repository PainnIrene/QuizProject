import sharp from "sharp";
import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import {
  minioClient,
  BUCKET_NAME,
  AVATAR_PATH,
} from "../configs/minio.config.js";
import { randomUUID } from "crypto";

export class AvatarService {
  /**
   * Upload avatar và return public URL
   */
  static async uploadAvatar(fileBuffer, userId) {
    try {
      // 1. Process image
      const processedBuffer = await sharp(fileBuffer)
        .resize(400, 400, { fit: "cover", position: "center" })
        .webp({ quality: 85 })
        .toBuffer();

      // 2. Generate filename
      const timestamp = Date.now();
      const uniqueId = randomUUID().slice(0, 8);
      const filename = `avatar-${timestamp}-${uniqueId}.webp`;
      const key = `${AVATAR_PATH}/${userId}/${filename}`;

      // 3. Upload to Minio
      await minioClient.send(
        new PutObjectCommand({
          Bucket: BUCKET_NAME,
          Key: key,
          Body: processedBuffer,
          ContentType: "image/webp",
          CacheControl: "max-age=31536000",
        })
      );

      // 4. Return public URL (construct manually)
      const publicUrl = `${process.env.MINIO_PUBLIC_URL}/${BUCKET_NAME}/${key}`;

      return { url: publicUrl, key };
    } catch (error) {
      throw new Error(`Avatar upload failed: ${error.message}`);
    }
  }

  /**
   * Delete avatar by extracting key from URL
   */
  static async deleteAvatarFromUrl(avatarUrl) {
    try {
      if (!avatarUrl) return;

      // Extract key from URL: http://localhost:9000/quiz-app/avatars/userId/filename.webp
      const urlParts = avatarUrl.split("/");
      const bucketIndex = urlParts.findIndex((part) => part === BUCKET_NAME);

      if (bucketIndex === -1) return;

      const key = urlParts.slice(bucketIndex + 1).join("/");

      await minioClient.send(
        new DeleteObjectCommand({
          Bucket: BUCKET_NAME,
          Key: key,
        })
      );

      console.log(`Deleted avatar: ${key}`);
    } catch (error) {
      console.error("Failed to delete avatar:", error);
    }
  }

  /**
   * Validate file
   */
  static validateFile(file) {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.mimetype)) {
      throw new Error(
        "Invalid file type. Only JPEG, PNG, and WebP are allowed."
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error("File too large. Maximum size is 5MB");
    }
  }
}
