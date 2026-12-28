const express = require('express');
const db = require('../config/database');
const AppError = require('../utils/app-error');
const { validateId, validateUser } = require('../middleware/validate.middleware');

const router = express.Router();

// Returns the user, or stops the request with 404
const findUser = async (id) => {
  const [rows] = await db.execute('SELECT * FROM users WHERE id = ?', [id]);
  if (rows.length === 0) throw new AppError(404, 'User not found');
  return rows[0];
};

// Stops the request with 409 if another user already has this email
const checkEmailIsFree = async (email, ignoreId = 0) => {
  const [rows] = await db.execute(
    'SELECT id FROM users WHERE email = ? AND id <> ?',
    [email, ignoreId]
  );
  if (rows.length > 0) throw new AppError(409, 'Email already exists');
};

// GET /api/users
router.get('/', async (req, res) => {
  const [users] = await db.execute('SELECT * FROM users ORDER BY id');
  res.json({ success: true, count: users.length, data: users });
});

// GET /api/users/:id
router.get('/:id', validateId, async (req, res) => {
  const user = await findUser(req.id);
  res.json({ success: true, data: user });
});

// POST /api/users
router.post('/', validateUser, async (req, res) => {
  const { name, email } = req.data;
  await checkEmailIsFree(email);

  const [result] = await db.execute(
    'INSERT INTO users (name, email) VALUES (?, ?)',
    [name, email]
  );

  const user = await findUser(result.insertId);
  res.status(201).json({ success: true, message: 'User created successfully', data: user });
});

// PUT /api/users/:id
router.put('/:id', validateId, validateUser, async (req, res) => {
  const { name, email } = req.data;
  await findUser(req.id);
  await checkEmailIsFree(email, req.id);

  await db.execute('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, req.id]);

  const user = await findUser(req.id);
  res.json({ success: true, message: 'User updated successfully', data: user });
});

// DELETE /api/users/:id
router.delete('/:id', validateId, async (req, res) => {
  await findUser(req.id);
  await db.execute('DELETE FROM users WHERE id = ?', [req.id]);
  res.json({ success: true, message: 'User deleted successfully' });
});

module.exports = router;
