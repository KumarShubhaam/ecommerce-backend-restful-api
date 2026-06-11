import mongoose, { Model, type InferSchemaType } from "mongoose";

const productSchema = new mongoose.Schema({
  product_id: mongoose.Types.ObjectId,
  name: String,
  description: String,
  imageUrl: [String],
  price: {
    type: Number,
    min: 0 
  },
  category: String
});


export type ProductType = InferSchemaType<typeof productSchema>
export const productModel: Model<ProductType> = mongoose.model<ProductType>('products', productSchema);