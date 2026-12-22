// Kelas error aplikasi dengan kode error standar (E.8)
class AppError extends Error {
  constructor(code, message, statusCode = 400) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
  }
}

module.exports = AppError;
