import type { Request, Response, NextFunction } from "express";
import CartRepository from "./repository.cart.js";

export default class CartController {
  private repository: CartRepository;

  constructor() {
    this.repository = new CartRepository();
  }

  async getCartItemForUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      if (!userId) {
        res.status(400).json({ message: "userId is required" });
        return;
      }
      const items = await this.repository.getItemForUser(userId as string);
      res.status(200).json({ items });
    } catch (error) {
      next(error);
    }
  }

  async addCartItemForUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const { productId } = req.body;
      if (!userId || !productId) {
        res.status(400).json({ message: "userId and productId are required" });
        return;
      }
      const item = await this.repository.addToCart(userId as string, productId as string);
      res.status(200).json({ item });
    } catch (error) {
      next(error);
    }
  }

  async deleteItemFromCart(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const { productId } = req.body;
      if (!userId || !productId) {
        res.status(400).json({ message: "userId and productId are required" });
        return;
      }
      const result = await this.repository.deleteItemFromCart(userId as string, productId as string);
      if (result === null) {
        res.status(404).json({ message: "Cart item not found" });
        return;
      }
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}