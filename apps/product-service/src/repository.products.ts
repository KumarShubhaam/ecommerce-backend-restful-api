import mongoose, { Model } from 'mongoose';
import { productModel, type ProductType } from './model.products.js';


// CRUD

export default class ProductRepository{
  private model;

  constructor(){
    this.model = productModel;
  }
  
  //CREATE
  async addNewProduct(productDetails: ProductType){
    try {
      let product = await this.model.create(productDetails);
      return product;
    } catch (error) {
      console.log('Error occured with addNewProduct', error);
    }
  }

  // READ
  async findById(id: string){
    try {
      let product = await this.model.findById(id);
      return product;
    } catch (error) {
      console.log('Error occured with findById', error);
    }
  }

  async findProducts(filter: object, skip: number, limit: number){
    try {
      let products = await this.model.find(filter).sort({createAt: -1}).skip(skip).limit(limit);
      return products;
    } catch (error) {
      console.log('Error occured with findProducts', error);
    }
  }
  





}







// UPDATE


// DELETE