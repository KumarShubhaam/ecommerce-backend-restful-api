import { getServiceConfig } from '@myapp/libs';
import express from 'express';
import connectToDb from './config.db.user.js';



const app = express();

const config = getServiceConfig('user-service');


app.listen(config.port, (err) => {
  if(err){
    console.log('Error occured while starting the user-service,', err);
  }
  console.log('User-service started on', config.port);
  connectToDb();
})

export default app;