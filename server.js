require('dotenv').config({ quiet: true }); // must run before the database config is loaded

const express = require('express');
const db = require('./config/database');
const logger = require('./middleware/logger.middleware');
const { notFound, errorHandler } = require('./middleware/error.middleware');
const userRoutes = require('./routes/user.routes');
const categoryRoutes = require('./routes/category.routes');
const productRoutes = require('./routes/product.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Application-level middleware
app.use(logger);
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Mini E-Commerce REST API is running' });
});
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);

// Must come after all routes
app.use(notFound);
app.use(errorHandler);

// Check the database first, then start listening
const start = async () => {
  try {
    await db.query('SELECT 1');
    console.log('Connected to MySQL');
  } catch (err) {
    console.error('Cannot connect to MySQL:', err.message || err.code);
    console.error('Check your .env file and make sure database.sql has been imported.');
    process.exit(1);
  }

  app.listen(PORT, (err) => {
    if (err) {
      console.error('Cannot start the server:', err.message);
      process.exit(1);
    }
    console.log(`Server running at http://localhost:${PORT}`);
  });
};

start();
