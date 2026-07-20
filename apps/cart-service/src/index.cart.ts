import express, {type Request, type Response, type NextFunction } from "express";
import app from "./server.cart.js";
import CartController from "./controller.cart.js";


const controller = new CartController();

app.use(express.json());

app.get('/', (req, res, next) => {
  return res.status(200).send({msg: 'Welcome to cart service'})
})



app.get('/cart/:userId', (req: Request, res: Response, next: NextFunction) => controller.getCartItemForUser(req, res, next));

app.post('/cart/:userId', (req: Request, res: Response, next: NextFunction) => controller.addCartItemForUser(req, res, next));

app.delete('/cart/:userId', (req: Request, res: Response, next: NextFunction) => controller.deleteItemFromCart(req, res, next));


app.use((req, res, next) => {
  return res.status(404).send({msg: 'Wrong Url for cart service'})
})