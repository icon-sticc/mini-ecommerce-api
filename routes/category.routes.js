const express = require('express');
const db = require('../config/database');
const AppError = require('../utils/app-error');
const { validateId, validateCategory } = require('../middleware/validate.middleware');

const router = express.Router();

// Returns the category, or stops the request with 404
const findCategory = async (id) => {
  const [rows] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);
  if (rows.length === 0) throw new AppError(404, 'Category not found');
  return rows[0];
};

// GET /api/categories
router.get('/', async (req, res) => {
  const [categories] = await db.execute('SELECT * FROM categories ORDER BY id');
  res.json({ success: true, count: categories.length, data: categories });
});

// GET /api/categories/:id
router.get('/:id', validateId, async (req, res) => {
  const category = await findCategory(req.id);
  res.json({ success: true, data: category });
});

// POST /api/categories
router.post('/', validateCategory, async (req, res) => {
  const { name, description } = req.data;

  const [result] = await db.execute(
    'INSERT INTO categories (name, description) VALUES (?, ?)',
    [name, description]
  );

  const category = await findCategory(result.insertId);
  res.status(201).json({ success: true, message: 'Category created successfully', data: category });
});

// PUT /api/categories/:id
router.put('/:id', validateId, validateCategory, async (req, res) => {
  const { name, description } = req.data;
  await findCategory(req.id);

  await db.execute(
    'UPDATE categories SET name = ?, description = ? WHERE id = ?',
    [name, description, req.id]
  );

  const category = await findCategory(req.id);
  res.json({ success: true, message: 'Category updated successfully', data: category });
});

// DELETE /api/categories/:id
router.delete('/:id', validateId, async (req, res) => {
  await findCategory(req.id);

  // A category that still has products must not be deleted
  const [rows] = await db.execute(
    'SELECT COUNT(*) AS total FROM products WHERE category_id = ?',
    [req.id]
  );
  if (rows[0].total > 0) {
    throw new AppError(409, `Category still has ${rows[0].total} product(s) and cannot be deleted`);
  }

  await db.execute('DELETE FROM categories WHERE id = ?', [req.id]);
  res.json({ success: true, message: 'Category deleted successfully' });
});

module.exports = router;
