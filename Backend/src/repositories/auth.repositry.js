import User from "../models/User.model.js";

export const findUserByEmail = async (email) => {
  return await User.findOne({ email });
};

export const findUserByUsername = async (username) => {
  return await User.findOne({ username });
};

export const createUser = async (userData) => {
  return await User.create(userData);
};

export const findUserById = async (id) => {
  return await User.findById(id).select("-password -refreshToken");
};

export const findUserByIdWithRefreshToken = async (id) => {
  return await User.findById(id).select("-password");
};

export const removeRefreshToken = async (userId) => {
  return await User.findByIdAndUpdate(
    userId,
    {
      $set: {
        refreshToken: "",
      },
    },
    {
      new: true,
    },
  );
};
