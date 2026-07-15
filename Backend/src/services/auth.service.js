import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as authRepository from "../repositories/auth.repositry.js";
import ApiError from "../utils/ApiError.js";

const generateAccessAndRefreshTokens = async (user) => {
  try {
    const accessToken = jwt.sign(
      {
        _id: user._id,
        email: user.email,
        username: user.username,
      },
      process.env.ACCESS_TOKEN_SECRET,
      {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
      },
    );

    const refreshToken = jwt.sign(
      {
        _id: user._id,
      },
      process.env.REFRESH_TOKEN_SECRET,
      {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRY,
      },
    );

    user.refreshToken = refreshToken;
    await user.save();

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(500, "Failed to generate access and refresh tokens");
  }
};

export const refreshAccessToken = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is required");
  }

  let decodedToken;

  try {
    decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET,
    );
  } catch (error) {
    throw new ApiError(401, "Refresh token has expired or is invalid");
  }

  const user = await authRepository.findUserByIdWithRefreshToken(
    decodedToken._id,
  );

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, "Refresh token does not match");
  }

  const { accessToken, refreshToken } =
    await generateAccessAndRefreshTokens(user);

  return {
    accessToken,
    refreshToken,
  };
};

export const registerUser = async (userData) => {
  const { fullName, username, email, password } = userData;
  if (
    [fullName, username, email, password].some(
      (field) => !field || field.trim() === "",
    )
  ) {
    throw new ApiError(400, "All fields are required");
  }
  const existingUserByEmail = await authRepository.findUserByEmail(email);

  if (existingUserByEmail) {
    throw new ApiError(409, "Email already exists");
  }

  const existingUserByUsername =
    await authRepository.findUserByUsername(username);

  if (existingUserByUsername) {
    throw new ApiError(409, "Username already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const createdUser = await authRepository.createUser({
    fullName,
    username,
    email,
    password: hashedPassword,
  });

  if (!createdUser) {
    throw new ApiError(500, "Failed to register user");
  }
  const user = await authRepository.findUserById(createdUser._id);

  if (!user) {
    throw new ApiError(500, "Failed to fetch registered user");
  }

  return user;
};

export const loginUser = async (userData) => {
  const { email, password } = userData;

  if ([email, password].some((field) => !field || field.trim() === "")) {
    throw new ApiError(400, "Email and Password are required");
  }

  const user = await authRepository.findUserByEmail(email);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect) {
    throw new ApiError(401, "Invalid email or password");
  }

  const { accessToken, refreshToken } =
    await generateAccessAndRefreshTokens(user);

  const userResponse = {
    _id: user._id,
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  return {
    user: userResponse,
    accessToken,
    refreshToken,
  };
};

export const logoutUser = async (userId) => {
  const user = await authRepository.removeRefreshToken(userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return true;
};
