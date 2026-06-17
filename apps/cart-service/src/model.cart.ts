import mongoose, { type InferSchemaType } from "mongoose";

const cartSchema = new mongoose.Schema({
  product: {
    type: mongoose.Types.ObjectId,
    ref: 'products',
    required: true
  },
  quantity: {
    type: Number,
    required: true
  },
  user: {
    type: mongoose.Types.ObjectId,
    ref: 'users',
    required: true
  }
});


export type CartType = InferSchemaType<typeof cartSchema>;

const cartModel = mongoose.model<CartType>('carts', cartSchema);

export default cartModel;


