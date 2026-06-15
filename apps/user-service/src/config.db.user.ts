import mongoose from 'mongoose';

export default async function connectToDb(){
  const dburl = `mongodb://10.156.14.235:27017,10.156.14.235:27018,10.156.14.235:27019/ecommerce`;
  try {
    await mongoose.connect(dburl);
    console.log('Connected to db');
  } catch (error) {
    console.log(error);
  }
}

