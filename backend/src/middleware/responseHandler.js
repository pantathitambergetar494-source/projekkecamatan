export const responseFormatter = (req, res, next) => {
  // Success response
  res.success = (data = null, message = 'Success', statusCode = 200) => {
    res.status(statusCode).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  };

  // Error response
  res.error = (message = 'Error', statusCode = 400, data = null) => {
    res.status(statusCode).json({
      success: false,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  };

  // Not found response
  res.notFound = (message = 'Not found') => {
    res.status(404).json({
      success: false,
      message,
      timestamp: new Date().toISOString()
    });
  };

  next();
};

export const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.name === 'ValidationError') {
    return res.error(err.message, 400);
  }

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.error('File size too large', 413);
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.error('Unexpected file field', 400);
  }

  res.error(err.message || 'Internal Server Error', err.statusCode || 500);
};
