export const setAuthCookies = (
  res,
  accessToken,
  refreshToken,
  accessTokenMaxAgeMs = process.env.ACCESS_TOKEN_EXPIRES_IN_MS,
  refreshTokenMaxAgeMs = process.env.REFRESH_TOKEN_EXPIRES_IN_MS
) => {
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: accessTokenMaxAgeMs,
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: refreshTokenMaxAgeMs,
  });
};

export const clearAuthCookies = (res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
};
