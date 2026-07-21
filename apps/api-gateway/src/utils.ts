import { type Response, type NextFunction } from 'express';
import { type ParsedQs } from 'qs';
import jwt from 'jsonwebtoken';
import { getAllServices, type ServiceType, type Request } from '@myapp/libs';


export function constructQueryParamString(query: ParsedQs): string {
  const params = new URLSearchParams();
  for (const key in query) {
    const value = query[key];
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === 'string') {
          params.append(key, item);
        }
      }
    } else if (typeof value === 'string') {
      params.append(key, value);
    }
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}


// RATE LIMITER
export function createRateLimiter(){
  const noOfRequestInTimeFrame = 50;
  const timeFrame = 1000 * 60 // milliseconds
  let clients = new Map<string, number>();

  setInterval(() => {
    clients.clear();
  }, timeFrame);


  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip ?? 'unkown';
    const reqCount = clients.get(ip) ?? 0;

    if(reqCount >= noOfRequestInTimeFrame){
      return res.status(429).send({msg: 'Server overload please try after some time!!'});
    }

    clients.set(ip, reqCount+1);
    return next();
  }
}



// --- MIDDLEWARES ---

export function serviceDiscovery(req: Request, res: Response, next: NextFunction) {
  const { path } = req;
  const services = getAllServices()

  const serviceConfig = services.find((service: ServiceType) => {
    return service.context.some((p: string) => path.toLowerCase().startsWith(p.toLowerCase()));
  });
  if (serviceConfig === undefined) {
    return res.status(404).send({ msg: 'No service found, please check the URL' });
  }
  req.service = serviceConfig;
  return next();
}

export function authenticateRequest(req: Request, res: Response, next: NextFunction) {
  const service = req.service!;

  if (!service.auth) {
    console.log('No authentication required for service:', service.name);
    return next();
  }

  const token = req.cookies?.token;
  if (token === undefined || token === null) {
    return res.status(401).send({ msg: 'Authenticate before proceeding...' });
  }

  const secret = process.env.JWT_SECRET;
  if (secret === undefined) {
    console.log('Could not find JWT_SECRET from environment variables.');
    return res.status(500).send({ msg: 'API-GATEWAY issue, try after sometime.' })
  }

  try {
    const payload = jwt.verify(token, secret);
    req.payload = payload;
  } catch (error) {
    return res.status(401).send({ msg: 'Token not verified' });
  }

  return next();
}
