import express, { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { v2 as cloudinary } from "cloudinary";
import {
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  CLOUDINARY_CLOUD_NAME,
} from "./secrets";

// Load environment variables
dotenv.config();

// Validate required environment variables
const mongoURI = process.env.MONGODB_URI;
const PORT = process.env.PORT || 5000;

if (!mongoURI) {
  throw new Error("❌ MONGODB_URI is not defined in environment variables");
}

// Configure Cloudinary
cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
});

const app = express();

// ================= MIDDLEWARE =================
app.use(
  cors({
    origin: "*", // change to your frontend domain in production
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// ================= ROUTES =================
import authRoutes from "./modules/auth/auth.routes";
import userRoutes from "./modules/users/users.routes";
import forumRoutes from "./modules/forums/forums.routes";
import contentRoutes from "./modules/content/content.routes";

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/forums", forumRoutes);
app.use("/api/content", contentRoutes);

// Health check route
app.get("/", (req: Request, res: Response) => {
  res.json({ message: "ACSP Backend API" });
});

// ================= ERROR HANDLING =================

// 404 handler
app.use("*", (req: Request, res: Response) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler
app.use(
  (err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error(err.stack);
    res.status(500).json({ message: "Something went wrong!" });
  }
);

// ================= DATABASE CONNECTION =================
mongoose
  .connect(mongoURI)
  .then(() => {
    console.log("✅ Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("❌ Error connecting to MongoDB:", error);
    process.exit(1);
  });
