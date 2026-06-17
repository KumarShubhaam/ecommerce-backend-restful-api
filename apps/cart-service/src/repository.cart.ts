import cartModel from "./model.cart.js";


export default class CartRepository {
  private model;

  constructor() {
    this.model = cartModel;
  }

  async getItemForUser(userId: string) {
    try {
      const cartItems = await this.model.find({ user: userId });
      return cartItems.map((item) => item.toJSON());
    } catch (error) {
      console.error('Error occured in repository', error);
      throw error;
    }
  }

  async addToCart(userId: string, productId: string) {
    try {
      const existingCartItem = await this.model.findOne({ user: userId, product: productId });
      if (existingCartItem) {
        existingCartItem.quantity += 1
        await existingCartItem.save();
        return existingCartItem.toJSON();
      } else {
        const cartItem = await this.model.create({
          product: productId,
          quantity: 1,
          user: userId
        })
        return cartItem.toJSON();
      }
    } catch (error) {
      console.error('Error occured in repository', error);
      throw error;
    }
  }

  async deleteItemFromCart(userId: string, productId: string) {
    try {
      const existingCartItem = await this.model.findOne({ user: userId, product: productId });
      if (!existingCartItem) {
        return null;
      }
      if (existingCartItem.quantity > 1) {
        existingCartItem.quantity -= 1;
        await existingCartItem.save();
        return existingCartItem.toJSON();
      } else {
        await existingCartItem.deleteOne();
        return { deleted: true };
      }
    } catch (error) {
      console.error('Error occured in repository', error);
      throw error;
    }
  }
}