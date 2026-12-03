const mongoose = require('mongoose');
const app = require('./app');

// Приложение и маршруты — в app.js (его же импортируют API-тесты),
// здесь только подключение к MongoDB и запуск HTTP-сервера.
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/itmentor';
const PORT = process.env.PORT || 8000;

mongoose
    .connect(MONGO_URL)
    .then(() => {
        console.log('Connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    });
