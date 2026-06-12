import type { Request, Response, NextFunction } from "express";
import ProductRepository from "./repository.products.js";
import { querySchema } from "./utils.products.js";


export default class ProductController {
  private repository;
  constructor() {
    this.repository = new ProductRepository();
  }

  async getProducts(req: Request, res: Response, next: NextFunction) {
    try {
      const { query } = req;

      let queryResult = querySchema.safeParse(query);
      if(!queryResult.success){
        return res.status(403).send({error: 'Error in query string.'})
      }
      
      let { page, limit, ...filter } = queryResult.data;

      let skip = (page - 1) * limit;

      let result = await this.repository.findProducts(filter, skip, limit);
      return res.status(200).send({ products: result });
    } catch (error) {
      console.log('Error occured in controller getProducts', error);
    }
  }

  async getProductById(req: Request, res: Response, next: NextFunction) {
    try {
      const idParam = req.params.id;
      const id = Array.isArray(idParam) ? idParam[0] : idParam;
      if (!id) {
        return res.status(403).send({ error: 'Provide id as of the product' });
      }
      let result = await this.repository.findById(id);
      return res.status(200).send([result]);

    } catch (error) {
      console.log('Error occured in controller getProductById', error);
    }
  }

  async addProduct(req: Request, res: Response, next: NextFunction) {
    try {
      let product = req.body;
      let result = await this.repository.addNewProduct(
        {
          name: product.name, 
          description: product.description, 
          category: product.category,
          price: Number(product.price),
          imageUrl: []
        });
      return res.status(201).send({newProduct: result});
    } catch (error) {
      console.log('Error occured in addProduct', error);
      return res.status(401).send({msg: 'Could not create user'});
    }
  }
}




const filterQuery = (query: any) => {
  let filteredQuery: { [key: string]: string | number | string[] } = {};
  if (query.name) {
    filteredQuery.name = String(query.name);
  }
  if (query.product_id) {
    filteredQuery.product_id = String(query.product_id)
  }
  if (query.category) {
    filteredQuery.category = query.category;
  }
  if (query.description) {
    filteredQuery.description = query.description
  }

  return filteredQuery;
}