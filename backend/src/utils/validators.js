export const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isValidUsername = (username) =>
  typeof username === "string" && /^[a-zA-Z0-9_]{3,20}$/.test(username);

export const isValidPassword = (password) =>
  typeof password === "string" &&
  /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(password);
