import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  try {
    const uri = process.env.MONGO_URI;
    
    if (!uri) {
      throw new Error("MONGO_URI is not defined in environment variables");
    }

    await mongoose.connect(uri);

    console.log("✅ MongoDB connected successfully\n");
  } catch (error: any) {  
    console.error("❌ MongoDB connection failed");
    console.error(error.message);
    process.exit(1); 
  }
};

export default connectDB; 