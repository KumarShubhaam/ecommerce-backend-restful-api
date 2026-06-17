import mongoose from "mongoose";

export default async function connectToDb(){
  try {
    const url = `mongodb://10.156.14.235:27017,10.156.14.235:27018,10.156.14.235:27019/ecommerce`;
    await mongoose.connect(url);
    console.log('Connected to db');
  } catch (error) {
    console.log('Error in connecting to db', error);
    process.exit(1);
  }
}