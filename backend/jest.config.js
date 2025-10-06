// jest.config.js
export default {
  transform: {
    "^.+\\.js$": "babel-jest",
  },
  testEnvironment: "node",

  setupFiles: ["<rootDir>/test/config/loadEnv.js"],
};
