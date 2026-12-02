const globalErrorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  const isOperational = err.isOperational === true;

  const statusCode = isOperational ? err.statusCode : 400;
  const message = isOperational ? err.message : "Try again";

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = globalErrorHandler;
