// Titik masuk server Express
const app = require('./app');
const env = require('./config/env');

app.listen(env.PORT, () => {
  console.log(`Server berjalan di port ${env.PORT}`);
});
