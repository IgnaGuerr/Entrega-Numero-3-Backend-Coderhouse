import express from "express";
import http from "http";
import { Server } from "socket.io";
import { engine } from "express-handlebars";
import path from "path";
import mongoose from "mongoose";
import dotenv from "dotenv";

import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 8080;
const MONGO_URI = process.env.MONGO_URI;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(process.cwd(), "src/public")));

// Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(process.cwd(), "src/views"));

// Routers
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/", viewsRouter);

// Socket.io (si lo seguís usando)
io.on("connection", (socket) => {
  console.log("Cliente conectado");
  // Opcional: emitir lista inicial o escuchar eventos de productos
});

async function start() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Mongo conectado");
    server.listen(PORT, () => console.log(`Server en http://localhost:${PORT}`));
  } catch (err) {
    console.error("Error arrancando:", err);
  }
}

start();
