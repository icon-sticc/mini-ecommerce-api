const AppError = require('../utils/app-error');

const MAX_INT = 2147483647; // largest value of a MySQL INT
const MAX_PRICE = 99999999.99; // largest value of DECIMAL(10,2)
const MAX_TEXT = 5000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isEmpty = (value) => value === undefined || value === null;

// Accepts 5 and "5", returns a number; returns null for anything else
const toId = (value) => {
  if (!/^\d+$/.test(String(value))) return null;
  const id = Number(value);
  return id >= 1 && id <= MAX_INT ? id : null;
};

const checkRequiredText = (value, field, max, errors) => {
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push(`${field} is required and must be text`);
    return null;
  }
  const text = value.trim();
  if (text.length > max) errors.push(`${field} must be at most ${max} characters`);
  return text;
};

const checkOptionalText = (value, field, max, errors) => {
  if (isEmpty(value)) return null;
  if (typeof value !== 'string') {
    errors.push(`${field} must be text`);
    return null;
  }
  const text = value.trim();
  if (text.length > max) errors.push(`${field} must be at most ${max} characters`);
  return text || null;
};

const stopIfInvalid = (errors) => {
  if (errors.length > 0) throw new AppError(400, 'Validation failed', errors);
};

// Checks :id in the URL
const validateId = (req, res, next) => {
  const id = toId(req.params.id);
  if (id === null) throw new AppError(400, 'ID must be a positive whole number');
  req.id = id;
  next();
};

// Each function below puts the cleaned values in req.data for the route to use
const validateUser = (req, res, next) => {
  const body = req.body || {};
  const errors = [];

  const name = checkRequiredText(body.name, 'name', 100, errors);
  const email = checkRequiredText(body.email, 'email', 150, errors);
  if (email && !EMAIL_PATTERN.test(email)) errors.push('email is not a valid email address');

  stopIfInvalid(errors);
  req.data = { name, email: email.toLowerCase() };
  next();
};

const validateCategory = (req, res, next) => {
  const body = req.body || {};
  const errors = [];

  const name = checkRequiredText(body.name, 'name', 100, errors);
  const description = checkOptionalText(body.description, 'description', MAX_TEXT, errors);

  stopIfInvalid(errors);
  req.data = { name, description };
  next();
};

const validateProduct = (req, res, next) => {
  const body = req.body || {};
  const errors = [];

  const name = checkRequiredText(body.name, 'name', 150, errors);
  const description = checkOptionalText(body.description, 'description', MAX_TEXT, errors);
  const image = checkOptionalText(body.image, 'image', 255, errors);

  const { price, stock } = body;
  if (typeof price !== 'number' || price < 0 || price > MAX_PRICE) {
    errors.push(`price is required and must be a number from 0 to ${MAX_PRICE}`);
  } else if (Number(price.toFixed(2)) !== price) {
    errors.push('price must have at most 2 decimal places');
  }

  if (!Number.isInteger(stock) || stock < 0 || stock > MAX_INT) {
    errors.push('stock is required and must be a whole number, 0 or more');
  }

  const categoryId = toId(body.category_id);
  if (categoryId === null) {
    errors.push('category_id is required and must be a positive whole number');
  }

  stopIfInvalid(errors);
  req.data = { name, description, price, stock, image, category_id: categoryId };
  next();
};

module.exports = { toId, validateId, validateUser, validateCategory, validateProduct };
