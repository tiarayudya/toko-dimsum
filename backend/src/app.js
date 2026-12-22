// Konfigurasi aplikasi Express: middleware global dan pemasangan rute
const express = require('express');
const app = express();

app.use(express.json());

module.exports = app;
