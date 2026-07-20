import fs from 'fs';
import YAML from 'yaml';
import { type JwtPayload } from 'jsonwebtoken';
import { type Request as ExpressRequest, type Response, type NextFunction } from 'express';
import path from 'path';


export interface ServiceType {
  name: string;
  url: string;
  context: string[];
  port: number;
  auth: boolean;
}

export type Request = ExpressRequest & { service?: ServiceType | undefined, payload?: string | JwtPayload }; 

const servicesFilePath = path.join(import.meta.dirname, '..', 'services.yaml');

export function getAllServices(): ServiceType[] {
  let file = fs.readFileSync(servicesFilePath, 'utf-8');
  let services = YAML.parse(file);
  return services;
}

export function loadYamlConfig(){
  const file = fs.readFileSync(servicesFilePath, 'utf-8');
  const allServices = YAML.parse(file);
  return allServices;
}

const allServices = loadYamlConfig();

export function getServiceConfig(serviceName: string): ServiceType {
  return allServices.find((s: ServiceType) => s.name === serviceName)
}

// --- MIDDLEWARES ---

