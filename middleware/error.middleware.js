const AppError = require('../utils/app-error');

// Runs when no route matched the request
const notFound = (req, res, next) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// MySQL errors that are caused by the request, not by the server
const mysqlErrors = {
  ER_DUP_ENTRY: [409, 'Email already exists'],
  ER_ROW_IS_REFERENCED_2: [409, 'Category still has products and cannot be deleted'],
  ER_NO_REFERENCED_ROW_2: [400, 'category_id does not match an existing category']
};

// Express knows this is an error handler because it has 4 parameters
const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;

  if (mysqlErrors[err.code]) {
    [status, message] = mysqlErrors[err.code];
  } else if (err.type === 'entity.parse.failed') {
    message = 'Request body is not valid JSON';
  }

  if (status >= 500) {
    console.error(err); // full details stay in the server console
    message = 'Internal server error';
  }

  const body = { success: false, message };
  if (err.errors && status < 500) body.errors = err.errors;

  res.status(status).json(body);
};

module.exports = { notFound, errorHandler };
