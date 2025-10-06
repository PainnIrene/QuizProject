// test/units/utils/jwt.test.js

import {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from "../../../src/utils/jwt.js";

describe("JWT Utilities", () => {
  const payload = { userId: "test-user-id" };

  test("generateAccessToken should return a valid JWT", () => {
    const token = generateAccessToken(payload);
    expect(typeof token).toBe("string");
    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe(payload.userId);
  });

  test("generateRefreshToken should return a valid JWT", () => {
    const token = generateRefreshToken(payload);
    expect(typeof token).toBe("string");
    const decoded = verifyRefreshToken(token);
    expect(decoded.userId).toBe(payload.userId);
  });

  test("verifyAccessToken should decode the token correctly", () => {
    const token = generateAccessToken(payload);
    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe(payload.userId);
  });

  test("verifyRefreshToken should decode the token correctly", () => {
    const token = generateRefreshToken(payload);
    const decoded = verifyRefreshToken(token);
    expect(decoded.userId).toBe(payload.userId);
  });

  test("verifyRefreshToken should throw error for tampered token", () => {
    const token = generateRefreshToken(payload);
    const tampered = token.slice(0, -1) + "X"; // corrupt the token

    expect(() => verifyRefreshToken(tampered)).toThrow();
  });
});
