import bcrypt from "bcrypt";
import * as authRepository from "../repositories/auth.repositry.js"
import ApiError from "../utils/ApiError.js";

export const registerUser = async (userData) => {
  const { fullName, username, email, password } = userData;
  if (
    [fullName, username, email, password].some(
      (field) => !field || field.trim() === ""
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