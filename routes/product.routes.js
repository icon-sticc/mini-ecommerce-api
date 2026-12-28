const express = require('express');
const db = require('../config/database');
const AppError = require('../utils/app-error');
const { toId, validateId, validateProduct } = require('../middleware/validate.middleware');

const router = express.Router();

// Every product is returned together with its category
const SELECT_PRODUCTS = `
  SELECT p.*, c.name AS category_name, c.description AS category_description
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

// Moves the category columns into a nested "category" object
const formatProduct = ({ category_name, category_description, ...product }) => ({
  ...product,
  category: {
    id: product.category_id,
    name: category_name,
    description: category_description
  }
});

// Returns the product, or stops the request with 404
const findProduct = async (id) => {
  const [rows] = await db.execute(`${SELECT_PRODUCTS} WHERE p.id = ?`, [id]);
  if (rows.length === 0) throw new AppError(404, 'Product not found');
  return formatProduct(rows[0]);
};

const checkCategoryExists = async (categoryId) => {
  const [rows] = await db.execute('SELECT id FROM categories WHERE id = ?', [categoryId]);
  if (rows.length === 0) {
    throw new AppError(400, 'category_id does not match an existing category');
  }
};

// GET /api/products
// GET /api/products?search=laptop
// GET /api/products?category_id=1
router.get('/', async (req, res) => {
  const { search, category_id } = req.query;
  const conditions = [];
  const values = [];

  if (search !== undefined) {
    if (typeof search !== 'string') throw new AppError(400, 'search must be text');
    // % and _ are wildcards in LIKE, so escape them to search for them literally
    const text = search.trim().replace(/[\\%_]/g, '\\$&');
    conditions.push('p.name LIKE ?');
    values.push(`%${text}%`);
  }

  if (category_id !== undefined) {
    const id = toId(category_id);
    if (id === null) throw new AppError(400, 'category_id must be a positive whole number');
    conditions.push('p.category_id = ?');
    values.push(id);
  }

  // Only fixed text goes into the SQL string; user values are always parameters
  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await db.execute(`${SELECT_PRODUCTS} ${where} ORDER BY p.id`, values);

  res.json({ success: true, count: rows.length, data: rows.map(formatProduct) });
});

// GET /api/products/:id
router.get('/:id', validateId, async (req, res) => {
  const product = await findProduct(req.id);
  res.json({ success: true, data: product });
});

// POST /api/products
router.post('/', validateProduct, async (req, res) => {
  const { name, description, price, stock, image, category_id } = req.data;
  await checkCategoryExists(category_id);

  const [result] = await db.execute(
    `INSERT INTO products (name, description, price, stock, image, category_id)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [name, description, price, stock, image, category_id]
  );

  const product = await findProduct(result.insertId);
  res.status(201).json({ success: true, message: 'Product created successfully', data: product });
});

// PUT /api/products/:id
router.put('/:id', validateId, validateProduct, async (req, res) => {
  const { name, description, price, stock, image, category_id } = req.data;
  await findProduct(req.id);
  await checkCategoryExists(category_id);

  await db.execute(
    `UPDATE products
     SET name = ?, description = ?, price = ?, stock = ?, image = ?, category_id = ?
     WHERE id = ?`,
    [name, description, price, stock, image, category_id, req.id]
  );

  const product = await findProduct(req.id);
  res.json({ success: true, message: 'Product updated successfully', data: product });
});

// DELETE /api/products/:id
router.delete('/:id', validateId, async (req, res) => {
  await findProduct(req.id);
  await db.execute('DELETE FROM products WHERE id = ?', [req.id]);
  res.json({ success: true, message: 'Product deleted successfully' });
});

module.exports = router;
