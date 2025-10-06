// utils/password.test.js
import { hashedPassword, comparePassword } from "../../../src/utils/password";
describe("Password utilities", () => {
  const plain = "MySecureP@ssw0rd";

  test("hashedPassword returns a hashed string different from input", async () => {
    const hash = await hashedPassword(plain);
    expect(typeof hash).toBe("string");
    expect(hash).not.toEqual(plain);
    expect(hash.length).toBeGreaterThan(20); // Bcrypt hashes are ~60 chars
  });

  test("comparePassword returns true for correct input", async () => {
    const hash = await hashedPassword(plain);
    const result = await comparePassword(plain, hash);
    expect(result).toBe(true);
  });

  test("comparePassword returns false for incorrect input", async () => {
    const hash = await hashedPassword(plain);
    const result = await comparePassword("WrongPassword", hash);
    expect(result).toBe(false);
  });

  test("comparePassword throws or fails gracefully with invalid hash", async () => {
    await expect(comparePassword(plain, "notAHash")).resolves.toBe(false); // bcrypt returns false
  });

  test("hashedPassword throws error when input is undefined", async () => {
    await expect(() => hashedPassword(undefined)).rejects.toThrow();
  });

  test("comparePassword throws or resolves false when input is null", async () => {
    const hash = await hashedPassword(plain);
    await expect(comparePassword(null, hash)).resolves.toBe(false);
  });
});
