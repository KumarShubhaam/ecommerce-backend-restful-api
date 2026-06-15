import { UserModel, type UserType, type UserDocument } from "./model.user.js";


export default class UserRepository {
  private model;

  constructor() {
    this.model = UserModel;
  }

  // CRUD

  // CREATE USER
  async createUser(userDetails: Omit<UserType, "createdAt" | "updatedAt">) {
    try {
      const user = await this.model.create(userDetails);
      return user;
    } catch (error) {
      console.log('Error occured in repository-createUser', error);
      return null
    }
  }


  async readUser(filter:Partial<Omit<UserType, "password">>, skip : number = 0, limit: number = 20): Promise<UserDocument[] | null> {
    try {
      const { email, gender, username, name } = filter;
      const query = this.model.find();
      // console.log('created query');
      if (gender){
        query.where('gender', gender);
      }

      if(name){
        if(name.first){
          query.where('name.first', name.first);
        }
        if(name.middle){
          query.where('name.middle', name.middle);
        }
        if(name.last){
          query.where('name.last', name.last);
        }
      }

      if(email){
        query.where('email', email);
      }

      if(username){
        query.where('username', username);
      }

      return await query.select('-password').sort({createdAt: -1}).skip(skip).limit(limit).exec();

    } catch (error) {
      console.log('Error occured in readUser', error);
      return null;
    }
  }

  async readUserForAuth(username: string): Promise<UserDocument | null> {
    try {
      return await this.model.findOne({ username }).exec();
    } catch (error) {
      console.log('Error occured in readUserForAuth', error);
      return null;
    }
  }

  async deleteUserByUsername(username: string){
    try {
      return await this.model.findOneAndDelete({username});
    } catch (error) {
      console.log('Error occured in deleteUserByUsername', error);
      return null;
    }
  }
}