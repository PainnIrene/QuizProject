import { S3Client } from "@aws-sdk/client-s3";
import { config } from "dotenv";

config();

// Minio S3 Client Configuration
const minioClient = new S3Client({
  endpoint: process.env.MINIO_ENDPOINT,
  region: process.env.MINIO_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.MINIO_ACCESS_KEY,
    secretAccessKey: process.env.MINIO_SECRET_KEY,
  },
  forcePathStyle: true, // Important for Minio
});

export { minioClient };

// Bucket configuration
export const BUCKET_NAME = process.env.MINIO_BUCKET_NAME;
export const AVATAR_PATH = "avatars";
