require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Простые маршруты для проверки
app.get('/', (req, res) => {
    res.json({
        message: '✅ URL Shortener API работает!',
        version: '1.0.0',
        endpoints: {
            health: 'GET /health',
            info: 'GET /'
        }
    });
});

app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'URL Shortener API',
        environment: process.env.NODE_ENV || 'development'
    });
});

// Эмуляция URL shortener без базы данных
const urlDatabase = new Map();

app.post('/api/url/shorten', (req, res) => {
    const { originalUrl } = req.body;

    if (!originalUrl) {
        return res.status(400).json({
            success: false,
            error: 'URL обязателен'
        });
    }

    // Простая валидация URL
    try {
        new URL(originalUrl);
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: 'Некорректный URL'
        });
    }

    // Генерация короткого кода
    const shortCode = Math.random().toString(36).substring(2, 8);
    urlDatabase.set(shortCode, originalUrl);

    res.json({
        success: true,
        data: {
            originalUrl,
            shortUrl: `http://localhost:${PORT}/${shortCode}`,
            shortCode
        }
    });
});

app.get('/:shortCode', (req, res) => {
    const { shortCode } = req.params;
    const originalUrl = urlDatabase.get(shortCode);

    if (!originalUrl) {
        return res.status(404).json({
            success: false,
            error: 'Ссылка не найдена'
        });
    }

    res.redirect(originalUrl);
});

// Обработка 404
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Маршрут не найден'
    });
});

// Обработка ошибок
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        error: 'Внутренняя ошибка сервера'
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`⏰ Started at: ${new Date().toISOString()}`);
});