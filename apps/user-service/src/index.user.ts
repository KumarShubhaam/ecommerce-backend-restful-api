import express, { type NextFunction, type Response, type Request } from 'express';
import app from './server.user.js';
import UserController from './controller.user.js';




const userController = new UserController();

app.use(express.json());

app.get('/', (req, res) => {
  return res.status(200).send({msg: 'Welcome to user-service'})
});



app.get('/users/:username', (req: Request, res: Response, next: NextFunction) => userController.getUserDetails(req, res, next))
app.post('/users/signin', (req: Request, res: Response, next: NextFunction) => userController.signin(req, res, next))
app.post('/users/signup', (req: Request, res: Response, next: NextFunction) => userController.signup(req, res, next))
