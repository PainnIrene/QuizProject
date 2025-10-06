import bcrypt from "bcrypt";
const SALT_ROUNDS = Number(process.env.PASSWORD_SALT_ROUND);

export const hashedPassword = async (password) => {
  try {
    // console.log("SALT ROUND", SALT_ROUNDS);
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    return bcrypt.hash(password, salt);
  } catch (err) {
    throw new Error("Hashing password failed");
  }
};

export const comparePassword = async (password, hashed) => {
  try {
    if (!password || !hashed) return false;
    return await bcrypt.compare(password, hashed);
  } catch {
    return false;
  }
};
