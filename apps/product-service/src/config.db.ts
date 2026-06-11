import mongoose from 'mongoose';


export async function connectToMongoDB() {
  const dbUrl = `mongodb://10.156.14.235:27017,10.156.14.235:27018,10.156.14.235:27019/ecommerce`
  try {
    await mongoose.connect(dbUrl);
    console.log('Connected to DB', dbUrl) 
  } catch (error) {
    console.log(error);
  }
}
