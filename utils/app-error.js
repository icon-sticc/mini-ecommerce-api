// An error that carries the HTTP status code to send to the client
class AppError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors; // optional list of validation messages
  }
}

module.exports = AppError;
