// utils/generateCode.js
import crypto from "crypto";

export function generateCode(length = 6) {
  const digits = "0123456789";
  let code = "";
  for (let i = 0; i < length; i++) {
    code += digits[Math.floor(Math.random() * digits.length)];
  }
  return code;
}

export function hashCode(code) {
  return crypto.createHash("sha256").update(code).digest("hex");
}
