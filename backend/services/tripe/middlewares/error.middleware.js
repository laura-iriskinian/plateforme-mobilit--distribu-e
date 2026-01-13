module.exports = (err, req, res, next) => {
  console.error(err);

  if (err.isOperational) {
    res.status(err.status).json({
      error: err.error,
      message: err.message,
      details: err.details || {}
    });
  } else {
    res.status(500).json({
      error: 'INTERNAL_SERVER_ERROR',
      message: 'Une erreur est survenue'
    });
  }
};
