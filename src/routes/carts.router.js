import { Router } from "express";
import { CartModel } from "../models/cart.model.js";
import { ProductModel } from "../models/product.model.js";

const router = Router();

// POST /api/carts -> crear carrito vacío
router.post("/", async (req, res) => {
  try {
    const cart = await CartModel.create({ products: [] });
    res.status(201).json({ status: "success", payload: cart });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// GET /api/carts/:cid -> traer carrito con populate
router.get("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await CartModel.findById(cid).populate("products.product").lean();
    if (!cart) return res.status(404).json({ status: "error", message: "Cart not found" });
    res.json({ status: "success", payload: cart });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// POST /api/carts/:cid/product/:pid -> agregar 1 o incrementar quantity
router.post("/:cid/product/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const cart = await CartModel.findById(cid);
    if (!cart) return res.status(404).json({ status: "error", message: "Cart not found" });

    const prodIndex = cart.products.findIndex(p => p.product.toString() === pid);
    if (prodIndex >= 0) {
      cart.products[prodIndex].quantity += 1;
    } else {
      cart.products.push({ product: pid, quantity: 1 });
    }

    await cart.save();
    const populated = await cart.populate("products.product");
    res.json({ status: "success", payload: populated });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// DELETE /api/carts/:cid/products/:pid -> eliminar producto del carrito
router.delete("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const cart = await CartModel.findById(cid);
    if (!cart) return res.status(404).json({ status: "error", message: "Cart not found" });

    cart.products = cart.products.filter(p => p.product.toString() !== pid);
    await cart.save();
    res.json({ status: "success" });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// PUT /api/carts/:cid -> reemplazar arreglo completo de productos
// Body: { products: [{ product: productId, quantity: N }, ...] }
router.put("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const { products } = req.body;
    const cart = await CartModel.findByIdAndUpdate(cid, { products }, { new: true }).populate("products.product");
    res.json({ status: "success", payload: cart });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// PUT /api/carts/:cid/products/:pid -> actualizar sólo cantidad
// Body: { quantity: Number }
router.put("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity } = req.body;
    const cart = await CartModel.findById(cid);
    if (!cart) return res.status(404).json({ status: "error", message: "Cart not found" });

    const prod = cart.products.find(p => p.product.toString() === pid);
    if (!prod) return res.status(404).json({ status: "error", message: "Product not in cart" });

    prod.quantity = quantity;
    await cart.save();
    const populated = await cart.populate("products.product");
    res.json({ status: "success", payload: populated });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

// DELETE /api/carts/:cid -> eliminar todos los productos del carrito
router.delete("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await CartModel.findById(cid);
    if (!cart) return res.status(404).json({ status: "error", message: "Cart not found" });
    cart.products = [];
    await cart.save();
    res.json({ status: "success" });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

export default router;
