import { productModel, type ProductType } from './model.products.js';
import { querySchema } from './utils.products.js';
import type { z } from 'zod';


// CRUD

export default class ProductRepository {
  private model;

  constructor() {
    this.model = productModel;
  }

  //CREATE
  async addNewProduct(productDetails: ProductType) {
    try {
      let product = await this.model.create(productDetails);
      return product;
    } catch (error) {
      console.log('Error occured with addNewProduct', error);
    }
  }

  // READ
  async findById(id: string) {
    try {
      let product = await this.model.findById(id);
      return product;
    } catch (error) {
      console.log('Error occured with findById', error);
    }
  }

  async findProducts(filter: Omit<z.infer<typeof querySchema>, "limit" | "page">, skip: number, limit: number) {
    try {
      let { minPrice, maxPrice, price, name, category } = filter;
      if (price) {
        minPrice = price;
        maxPrice = price;
      }
      let restFilter: { [key: string]: string } = {};
      if (name) {
        restFilter.name = name;
      }
      if (category) {
        restFilter.category = category;
      }
      let products = await this.model.find(
                                            {
                                              ...restFilter,
                                              price: { $gte: minPrice, $lte: maxPrice }
                                            }
                                          ).sort({ createAt: -1 }).skip(skip).limit(limit);
      return products;
    } catch (error) {
      console.log('Error occured with findProducts', error);
    }
  }






}







// UPDATE


// DELETE