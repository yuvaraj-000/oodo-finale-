const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  const status = err.statusCode ?? (res.statusCode !== 200 ? res.statusCode : 500);
  res.status(status).json({
    message: err.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

const notFound = (req, res, next) => {
  const err = new Error(`Not Found - ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
};

module.exports = { errorHandler, notFound };
