import { Router } from "express";
import { ProductModel } from "../models/product.model.js";
import { CartModel } from "../models/cart.model.js";

const router = Router();

router.get("/products", async (req, res) => {
  const { limit = 10, page = 1, sort, query } = req.query;
  // Reusar la misma lógica de filtrado/ordenamiento que en API
  // Simplifico: reuse la query del endpoint API (podés reutilizar con internal request)
  // Aquí hago una implementación corta:
  const filter = {};
  if (query) {
    if (query.includes(":")) {
      const [k, v] = query.split(":");
      filter[k] = k === "status" ? (v === "true") : v;
    } else filter.category = query;
  }
  const sortObj = sort === "asc" ? { price: 1 } : sort === "desc" ? { price: -1 } : {};
  const limitNum = parseInt(limit);
  const pageNum = parseInt(page);

  const totalDocs = await ProductModel.countDocuments(filter);
  const totalPages = Math.ceil(totalDocs / limitNum) || 1;

  const products = await ProductModel.find(filter)
    .sort(sortObj)
    .skip((pageNum - 1) * limitNum)
    .limit(limitNum)
    .lean();

  res.render("home", {
    products,
    pagination: {
      totalPages, page: pageNum
    }
  });
});

// Product detail
router.get("/products/:pid", async (req, res) => {
  const { pid } = req.params;
  const product = await ProductModel.findById(pid).lean();
  if (!product) return res.status(404).send("Producto no encontrado");
  res.render("productDetail", { product });
});

// Cart view
router.get("/carts/:cid", async (req, res) => {
  const { cid } = req.params;
  const cart = await CartModel.findById(cid).populate("products.product").lean();
  if (!cart) return res.status(404).send("Carrito no encontrado");
  res.render("cart", { cart });
});

export default router;
