import express, { type Response, type NextFunction } from 'express';
import { type Request } from '@myapp/libs';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

import { constructQueryParamString, serviceDiscovery, authenticateRequest, createRateLimiter } from './utils.js';

dotenv.config();

const app = express();

// body parser
app.use(express.json())
app.use(cookieParser())

app.use(createRateLimiter());

app.use('/api/v1', serviceDiscovery, authenticateRequest, async (req: Request, res: Response) => {

  const { method, body } = req;
  const service = req.service!;


  // define body
  let requestBody = undefined;
  if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
    requestBody = body;
  }

  const queryString = constructQueryParamString(req.query);

  console.log('Service Config:', service);
  const serviceUrl = `${service.url}:${service.port}${req.path}${queryString}`;
  console.log('service url:', serviceUrl);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    // fetch data from service
    const response = await fetch(serviceUrl, {
      headers: {
        'Content-Type': 'application/json',
        // 'set-cookie': 
        'User-Payload': JSON.stringify(req.payload || {})
      },
      method,
      body: JSON.stringify(requestBody),
      signal: controller.signal,
      
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 404) {
        throw Error('BadUrl');
      } else if (response.status === 401) {
        throw Error('Unauthorized');
      } else if (response.status === 403) {
        throw Error('Forbidden');
      } else if (response.status === 500) {
        throw Error('ServiceUnavailable');
      } else {
        throw Error('Unknown');
      }
    }
    const contentType = response.headers.get('content-type');
    const responseData = contentType?.includes('application/json')
      ? await response.json()
      : await response.text();

    // assign headers back to response of api-gateway
    const setCookieHeader = response.headers.get('set-cookie');
    if(setCookieHeader){
      res.setHeader('set-cookie', setCookieHeader);
    }

    return res.status(response.status).send(responseData);

  } catch (error) {
    clearTimeout(timeoutId);
    const msg = (error as Error).message;

    if (error instanceof Error && msg === 'BadUrl') {
      return res.status(404).send({ msg: 'Could not find resource for service, please check the URL' });
    } else if (msg === 'Unauthorized') {
      return res.status(401).send({ msg: 'Unauthorized' });
    } else if (msg === 'Forbidden') {
      return res.status(403).send({ msg: 'Forbidden' });
    } else if (msg === 'AbortError' || (error as Error).name === 'AbortError') {
      return res.status(504).send({ msg: `${service.name} timed out, try after some time.` });
    } else if ((error instanceof TypeError && msg === 'fetch failed') || msg === 'ServiceUnavailable') {
      return res.status(500).send({ msg: `${service.name} temporarily unavailable, try after some time.` });
    } else {
      return res.status(500).send({ msg: 'Something went wrong, try after some time.' });
    }
  }

});






app.get('/', (req: Request, res: Response, next: NextFunction) => {
  console.log('Request received at API Gateway /');
  res.send('Hello from API Gateway!');
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`API Gateway is running on port ${PORT}`);
});

