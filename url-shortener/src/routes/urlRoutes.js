const express = require('express');
const router = express.Router();
const urlController = require('../controllers/urlController');
const rateLimit = require('express-rate-limit');

// Лимитер для создания ссылок
const createUrlLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 минут
    max: 100, // максимум 100 запросов за 15 минут
    message: {
        success: false,
        error: 'Слишком много запросов для создания ссылок. Попробуйте позже.'
    }
});

// Лимитер для редиректов
const redirectLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    message: {
        success: false,
        error: 'Слишком много запросов для перенаправлений.'
    }
});

// Маршруты
router.post('/shorten', createUrlLimiter, urlController.createShortUrl);
router.get('/:shortCode/stats', urlController.getUrlStats);
router.get('/:shortCode', redirectLimiter, urlController.redirectToOriginal);

module.exports = router;