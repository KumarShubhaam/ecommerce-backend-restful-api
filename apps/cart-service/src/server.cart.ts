import { getServiceConfig } from '@myapp/libs';
import express from 'express';
import connectToDb from './config.db.cart.js';



const app = express();

const config = getServiceConfig('cart-service');


app.listen(config.port, (err) => {
  if(err){
    console.log('Error occured while starting the user-service,', err);
  }
  console.log('cart-service started on', config.port);
  connectToDb();
});

export default app;