import express from "express";
import request from "supertest";
import { setAuthCookies, clearAuthCookies } from "../../../src/utils/cookie.js";

const app = express();
app.use(express.json());

app.get("/set-cookie", (req, res) => {
  setAuthCookies(res, "accessToken123", "refreshToken123");
  res.send("Cookies set");
});

app.get("/clear-cookie", (req, res) => {
  clearAuthCookies(res);
  res.send("Cookies cleared");
});

describe("Cookie Utils", () => {
  test("setAuthCookies should set both access and refresh tokens", async () => {
    const res = await request(app).get("/set-cookie");
    const cookies = res.headers["set-cookie"];
    expect(cookies).toEqual(
      expect.arrayContaining([
        expect.stringContaining("accessToken"),
        expect.stringContaining("refreshToken"),
      ])
    );
  });

  test("clearAuthCookies should remove cookies", async () => {
    const res = await request(app).get("/clear-cookie");
    const cookies = res.headers["set-cookie"];
    expect(cookies).toEqual(
      expect.arrayContaining([
        expect.stringContaining("accessToken=;"),
        expect.stringContaining("refreshToken=;"),
      ])
    );
  });
});
