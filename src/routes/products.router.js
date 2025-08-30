import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.send('Lista de productos');
});

router.get('/:pid', (req, res) => {
  const productId = req.params.pid;
  res.send(`Producto con ID: ${productId}`);
});

export default router;