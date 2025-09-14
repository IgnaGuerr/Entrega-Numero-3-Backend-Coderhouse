import mongoose from "mongoose";
const { Schema } = mongoose;

const cartProductSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  quantity: { type: Number, default: 1 }
});

const cartSchema = new Schema({
  products: [cartProductSchema]
}, { timestamps: true });

export const CartModel = mongoose.model("Cart", cartSchema);
