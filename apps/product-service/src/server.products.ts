import express from 'express';
import { getServiceConfig } from '@myapp/libs';
import { connectToMongoDB } from './config.db.js';


const app = express();
const config = getServiceConfig('product-service');
const PORT = config.port


app.listen(PORT, () => {
  console.log(config);
  console.log('product-service is running on port', PORT);
  connectToMongoDB();
})


export default app;