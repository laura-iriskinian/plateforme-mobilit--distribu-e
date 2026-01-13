class AppError extends Error {
  constructor({ status, error, message, details }) {
    super(message);
    this.status = status;
    this.error = error;
    this.details = details;
    this.isOperational = true;
  }
}

module.exports = AppError;
