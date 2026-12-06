
import mongoose from "mongoose";

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI?.trim();

  if (!mongoURI) {
    throw new Error("MONGODB_URI is missing");
  }

  const connection = await mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(
    `MongoDB Connected: ${connection.connection.host}`
  );

  console.log(
    `Database: ${connection.connection.name}`
  );

  return connection;
};

export default connectDB;
