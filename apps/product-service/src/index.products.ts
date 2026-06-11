import type { Request, Response, NextFunction } from 'express';
import express from 'express';
import ProductController from './controller.products.js';
import app from './server.products.js';

const controller = new ProductController();


// parse json data
app.use(express.json());

// parse URL encoded data 
app.use(express.urlencoded({extended:true}));


app.get('/', (req, res) =>{
  return res.send('hello from product service');
})

app.get('/products', (req: Request, res: Response, next: NextFunction) => controller.getProducts(req, res, next));
app.get('/products/:id', (req: Request, res: Response, next: NextFunction) => controller.getProductById(req, res, next));

app.post('/products/', (req: Request, res: Response, next: NextFunction) => controller.addProduct(req, res, next));




