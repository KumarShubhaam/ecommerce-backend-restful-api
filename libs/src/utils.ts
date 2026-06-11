import fs from 'fs';
import YAML from 'yaml';
import { type Request as ExpressRequest, type Response, type NextFunction } from 'express';
import path from 'path';


export interface ServiceType {
  name: string;
  url: string;
  context: string[];
  port: number;
}

export type Request = ExpressRequest & { service?: ServiceType | undefined }; 

const servicesFilePath = path.join(import.meta.dirname, '..', 'services.yaml');

export function getAllServices(): ServiceType[] {
  let file = fs.readFileSync(servicesFilePath, 'utf-8');
  let services = YAML.parse(file);
  return services;
}

export function getServiceConfig(serviceName: string): ServiceType {
  let file = fs.readFileSync(servicesFilePath, 'utf-8');
  let services = YAML.parse(file);
  return services.find((s: ServiceType) => s.name === serviceName)
}

// --- MIDDLEWARES ---

