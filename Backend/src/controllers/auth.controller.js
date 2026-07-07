import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import * as authService from "../services/auth.service.js";

export const registerUser = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);

  return res.status(201).json(
    new ApiResponse(
      201,
      "User registered successfully",
      user
    )
  );
});


export const loginUser = asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } =
      await authService.loginUser(req.body);
  
    return res.status(200).json(
      new ApiResponse(200, "User logged in successfully", {
        user,
        accessToken,
        refreshToken,
      })
    );
  });