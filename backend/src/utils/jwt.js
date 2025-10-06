import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;
const ACCESS_TOKEN_EXPIRES_IN = process.env.ACCESS_TOKEN_EXPIRES_IN;

const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET;
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN;

//ENV Test
// console.log("ENV AT EX", ACCESS_TOKEN_EXPIRES_IN);
// console.log("ENV RT EX", REFRESH_TOKEN_EXPIRES_IN);

// Generate access token
export const generateAccessToken = (payload, jti = randomUUID()) => {
  return jwt.sign({ ...payload, jti }, ACCESS_TOKEN_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
  });
};

// Generate refresh token
export const generateRefreshToken = (payload, jti = randomUUID()) => {
  return jwt.sign({ ...payload, jti }, REFRESH_TOKEN_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES_IN,
  });
};

// Verify access token
export const verifyAccessToken = (token) => {
  return jwt.verify(token, ACCESS_TOKEN_SECRET);
};

// Verify refresh token
export const verifyRefreshToken = (token) => {
  return jwt.verify(token, REFRESH_TOKEN_SECRET);
};
