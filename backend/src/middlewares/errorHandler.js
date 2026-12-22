// Middleware penanganan error dan format respons standar E.8
module.exports = (err, req, res, next) => {
  res.status(err.statusCode || 500).json({
    success: false,
    error: { code: err.code || "INTERNAL_ERROR", message: err.message },
  });
};
