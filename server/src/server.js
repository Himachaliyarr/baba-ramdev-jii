const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const Order = require('./models/Order');

const app = express();
const port = Number(process.env.PORT) || 5000;
const unitPrice = 4999;

app.use(cors());
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

app.post('/api/orders', async (req, res, next) => {
  try {
    const { name, phone, address } = req.body;
    const quantity = Number(req.body.quantity);

    if (
      typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 120 ||
      typeof phone !== 'string' || !/^\+?[0-9\s()-]{10,20}$/.test(phone.trim()) ||
      typeof address !== 'string' || address.trim().length < 5 || address.trim().length > 1000 ||
      !Number.isInteger(quantity) || quantity < 1 || quantity > 10
    ) {
      return res.status(400).json({ message: 'Please enter valid order details.' });
    }

    const order = await Order.create({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      quantity,
      unitPrice,
      total: unitPrice * quantity,
    });

    res.status(201).json({
      message: 'Order received successfully.',
      orderId: order._id.toString(),
      createdAt: order.createdAt,
      name: order.name,
      phone: order.phone,
      address: order.address,
      quantity: order.quantity,
      unitPrice: order.unitPrice,
      total: order.total,
    });
  } catch (error) {
    next(error);
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.resolve(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Unable to process the request right now.' });
});

async function start() {
  const mongoUri = process.env.MONGODB_URI && process.env.MONGODB_URI.trim();
  if (!mongoUri) {
    throw new Error('MONGODB_URI is required in the project-root .env file.');
  }

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
  app.listen(port, () => {
    console.log(`Ramdev Murti API listening on port ${port}`);
  });
}

start().catch((error) => {
  console.error('MongoDB connection failed:', error.message);
  process.exitCode = 1;
});
