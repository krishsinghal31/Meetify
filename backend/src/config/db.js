import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    console.log('⚠️  MongoDB connection failed. Please ensure MongoDB is running on localhost:27017');
    console.log('💡 To start MongoDB: run "mongod" in a separate terminal');
    // Don't exit process, continue without database for demo purposes
  }
};

export default connectDB;