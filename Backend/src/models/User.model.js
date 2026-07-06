import mongoose from "mongoose"
const userSchema = new mongoose.Schema(
    {
      fullName: {
        type: String,
        required: true,
        trim: true,
      },
  
      username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
      },
  
      email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
      },
  
      password: {
        type: String,
        required: true,
      },
  
      role: {
        type: String,
        enum: ["USER", "ADMIN"],
        default: "USER",
      },
  
      refreshToken: {
        type: String,
        default: "",
      },
    },
    {
      timestamps: true,
    }
  );
  const User = mongoose.model("User", userSchema);

export default User;