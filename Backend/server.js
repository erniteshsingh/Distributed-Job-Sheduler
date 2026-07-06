import dotenv from "dotenv";
import app from "./src/app.js";
import connectDB from "./src/database/db.js";
dotenv.config();

connectDB()

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});