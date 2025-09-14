import { Router } from "express";
import { ProductModel } from "../models/product.model.js";

const router = Router();

/**
 Query params:
  - limit (default 10)
  - page (default 1)
  - sort (asc|desc) -> by price
  - query -> category=value OR status=true/false
**/
router.get("/", async (req, res) => {
  try {
    const { limit = 10, page = 1, sort, query } = req.query;
    const limitNum = Math.max(1, parseInt(limit));
    const pageNum = Math.max(1, parseInt(page));

    // Build filter
    const filter = {};
    if (query) {
      // Permitir query = "category:Electrónica" o "status:true" o "category=Electrónica"
      // Soportamos "category=Electrónica" o "status=true" o simplemente "Electrónica" como category
      if (query.includes(":")) {
        const [k, v] = query.split(":");
        filter[k] = (k === "status") ? (v === "true") : v;
      } else if (query.includes("=")) {
        const [k, v] = query.split("=");
        filter[k] = (k === "status") ? (v === "true") : v;
      } else {
        // treat as category
        filter["category"] = query;
      }
    }

    // Sorting
    let sortObj = {};
    if (sort === "asc") sortObj = { price: 1 };
    else if (sort === "desc") sortObj = { price: -1 };

    // Count total
    const totalDocs = await ProductModel.countDocuments(filter);

    const totalPages = Math.ceil(totalDocs / limitNum) || 1;
    const hasPrevPage = pageNum > 1;
    const hasNextPage = pageNum < totalPages;

    const products = await ProductModel.find(filter)
      .sort(sortObj)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    // Build links
    const buildLink = (page) => {
      if (!page) return null;
      const url = new URL(req.protocol + "://" + req.get("host") + req.originalUrl);
      const params = url.searchParams;
      params.set("page", page);
      url.search = params.toString();
      return url.toString();
    };

    const response = {
      status: "success",
      payload: products,
      totalPages,
      prevPage: hasPrevPage ? pageNum - 1 : null,
      nextPage: hasNextPage ? pageNum + 1 : null,
      page: pageNum,
      hasPrevPage,
      hasNextPage,
      prevLink: hasPrevPage ? buildLink(pageNum - 1) : null,
      nextLink: hasNextPage ? buildLink(pageNum + 1) : null
    };

    res.json(response);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: err.message });
  }
});

// Resto de endpoints CRUD (GET /:pid, POST, PUT, DELETE) similares a tu lógica previa pero usando ProductModel

router.get("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await ProductModel.findById(pid).lean();
    if (!product) return res.status(404).json({ status: "error", message: "Not found" });
    res.json({ status: "success", payload: product });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const data = req.body;
    const created = await ProductModel.create(data);
    res.status(201).json({ status: "success", payload: created });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

router.put("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const toUpdate = req.body;
    delete toUpdate._id;
    const updated = await ProductModel.findByIdAndUpdate(pid, toUpdate, { new: true }).lean();
    res.json({ status: "success", payload: updated });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

router.delete("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    await ProductModel.findByIdAndDelete(pid);
    res.json({ status: "success" });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

export default router;
