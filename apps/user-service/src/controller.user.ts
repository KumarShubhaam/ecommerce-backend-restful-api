import { type NextFunction, type Response, type Request } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import UserRepository from './repository.user.js';
import { encryptPlainText, isWeakPassword, validateEmail, validateMobileNumber } from './utils.user.js';



export default class UserController {
  private repository;
  constructor() {
    this.repository = new UserRepository();
  }

  async getUserDetails(req: Request, res: Response, next: NextFunction){
    try {
      const username = req.params.username;
      if(!username){
        return res.status(403).send({error: 'provide username for the details'})
      }
      if(Array.isArray(username)){
        return res.status(403).send({msg: 'Provide a single username not an array.'})
      }
      const user = await this.repository.readUser({username});
      if(!user){
        return res.status(400).send({msg: `No user found with username: ${username}`})
      }
      return res.status(200).send({data: user})
    } catch (error) {
      console.log('Error occured in controller-getUserDetails', error);
      return res.status(500).send({error: 'Internal Server Error'});
    }
  }


  async signup(req: Request, res: Response, next: NextFunction){
    try {
      let { username, name, email, password, mobile, gender, address } = req.body;

      if(!username){
        return res.status(403).send({error: 'username is required'});
      }
      if(!name || !name.first){
        return res.status(403).send({error: 'name is required in format name: {first, middle, last}'});
      }

      // verify if the username already exists
      const existingUser = await this.repository.readUser({username: username.toLowerCase()});
      if(existingUser != null && existingUser[0]){
        return res.status(403).send({msg: 'Username not available'});
      }
      // check for weak password
      if(isWeakPassword(password)){
        return res.status(403).send({msg: 'Weak password'});
      }
      const hashedPassword = await encryptPlainText(password);
      if(!hashedPassword){
        throw Error;
      }

      if(!validateEmail(email || "")){
        return res.status(403).send({error: 'Email not valid!'})
      }

      if(!validateMobileNumber(mobile || "")){
        return res.status(403).send({error: 'Invalid mobile number!'})
      }

      if(!(gender === 'Male' || gender === 'Female' || gender === 'Other')){
        return res.status(403).send({error: 'Invalid gender!'})
      }

      const userDetails = {
        name: {
          first: String(name.first),
          middle: String(name.middle),
          last: String(name.last)
        },
        username: username,
        email: email, 
        mobile: mobile,
        gender: gender,
        address: address,
        password: hashedPassword
      }

      const newUser = await this.repository.createUser(userDetails);
      return res.status(201).send({newUser});
    } catch (error) {
      console.log('Error occured in controller-signup', error);
      return res.status(500).send({error: 'Internal Server Error'});
    }
  }


  async signin(req: Request, res: Response, next: NextFunction){
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).send({ error: 'username and password are required' });
      }
      const user = await this.repository.readUserForAuth(username.toLowerCase());
      if(!user){
        return res.status(400).send({error: 'Username/password did not match'});
      }
      const isValid = await user.comparePassword(password);
      if(!isValid){
        return res.status(400).send({error: 'username/Password did not match'});
      }

      // create token
      const payload = {
        email: user.email,
        name: user.name,
        gender: user.gender,
        username: user.username
      }
      dotenv.config();
      const secret = process.env.JWT_SECRET;
      if(secret === undefined){
        console.log('Could not find JWT_SECRET from ENVIORNMENT variables.')
        return res.status(500).send({msg: 'USER-SERVICE issue, try after sometime.'})
      }
      const token = jwt.sign(payload, secret, { expiresIn: '1h' });
      res.cookie('token', token, { httpOnly: true, maxAge: 1000*60*60, secure: false });
      return res.status(200).send({ msg: 'Login successful', username: user.username })
    } catch (error) {
      console.log('Error occured in controller-signin', error);
      return res.status(500).send({error: 'Internal Server Error'});
    }
  }

}