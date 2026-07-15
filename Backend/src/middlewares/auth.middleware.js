import jwt from "jsonwebtoken";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import * as authRepository from "../repositories/auth.repositry.js";

export const verifyJWT = asyncHandler(async (req, res, next) => {
    
  // Get Access Token
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  // Check Token
  if (!token) {
    throw new ApiError(401, "Unauthorized request");
  }

  // Verify Token
  const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

  // Find User
  const user = await authRepository.findUserById(decodedToken._id);

  if (!user) {
    throw new ApiError(401, "Invalid access token");
  }

  // Attach User to Request
  req.user = user;

  next();
  
});
