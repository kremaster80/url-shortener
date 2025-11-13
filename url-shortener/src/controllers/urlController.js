const Url = require('../models/Url');
const UrlValidator = require('../utils/validators');
const ShortCodeGenerator = require('../utils/shortCodeGenerator');
const redisClient = require('../config/redis');

class UrlController {
    // Создание короткой ссылки
    async createShortUrl(req, res) {
        try {
            const { originalUrl, customCode, expiresInDays } = req.body;

            // Валидация входных данных
            const { error } = UrlValidator.validateCreateRequest(req.body);
            if (error) {
                return res.status(400).json({
                    success: false,
                    error: error.details[0].message
                });
            }

            // Проверка валидности URL
            if (!UrlValidator.validateUrl(originalUrl)) {
                return res.status(400).json({
                    success: false,
                    error: 'Некорректный URL. Убедитесь, что URL включает http:// или https://'
                });
            }

            let shortCode;

            // Обработка кастомного кода
            if (customCode) {
                if (!UrlValidator.validateCustomCode(customCode)) {
                    return res.status(400).json({
                        success: false,
                        error: 'Кастомный код может содержать только буквы, цифры, дефисы и подчеркивания (3-20 символов)'
                    });
                }

                // Проверка уникальности кастомного кода
                const existingUrl = await Url.findOne({ shortCode: customCode });
                if (existingUrl) {
                    return res.status(409).json({
                        success: false,
                        error: 'Этот короткий код уже используется'
                    });
                }
                shortCode = ShortCodeGenerator.generateCustom(customCode);
            } else {
                // Генерация случайного кода
                shortCode = ShortCodeGenerator.generateRandom();
            }

            // Создание срока действия
            const expiresAt = expiresInDays
                ? new Date(+new Date() + expiresInDays * 24 * 60 * 60 * 1000)
                : new Date(+new Date() + 30 * 24 * 60 * 60 * 1000);

            // Создание записи в базе данных
            const url = new Url({
                originalUrl,
                shortCode,
                expiresAt,
                createdBy: req.ip || 'anonymous'
            });

            await url.save();

            // Кэширование в Redis
            await redisClient.set(shortCode, originalUrl, 24 * 60 * 60); // 24 часа

            res.status(201).json({
                success: true,
                data: {
                    originalUrl,
                    shortUrl: `${req.protocol}://${req.get('host')}/${shortCode}`,
                    shortCode,
                    expiresAt: url.expiresAt,
                    clicks: url.clicks
                }
            });

        } catch (error) {
            console.error('Create short URL error:', error);
            res.status(500).json({
                success: false,
                error: 'Внутренняя ошибка сервера'
            });
        }
    }

    // Перенаправление по короткой ссылке
    async redirectToOriginal(req, res) {
        try {
            const { shortCode } = req.params;

            // Сначала проверяем кэш Redis
            const cachedUrl = await redisClient.get(shortCode);
            if (cachedUrl) {
                // Обновляем счетчик кликов асинхронно
                this.updateClickCount(shortCode);
                return res.redirect(302, cachedUrl);
            }

            // Если нет в кэше, ищем в базе данных
            const url = await Url.findOne({ shortCode });

            if (!url) {
                return res.status(404).json({
                    success: false,
                    error: 'Ссылка не найдена'
                });
            }

            if (!url.isActive()) {
                return res.status(410).json({
                    success: false,
                    error: 'Ссылка устарела'
                });
            }

            // Обновляем счетчик кликов
            url.clicks += 1;
            await url.save();

            // Сохраняем в кэш
            await redisClient.set(shortCode, url.originalUrl, 24 * 60 * 60);

            res.redirect(302, url.originalUrl);

        } catch (error) {
            console.error('Redirect error:', error);
            res.status(500).json({
                success: false,
                error: 'Внутренняя ошибка сервера'
            });
        }
    }

    // Получение статистики по ссылке
    async getUrlStats(req, res) {
        try {
            const { shortCode } = req.params;

            const url = await Url.findOne({ shortCode });

            if (!url) {
                return res.status(404).json({
                    success: false,
                    error: 'Ссылка не найдена'
                });
            }

            res.json({
                success: true,
                data: {
                    originalUrl: url.originalUrl,
                    shortCode: url.shortCode,
                    clicks: url.clicks,
                    createdAt: url.createdAt,
                    expiresAt: url.expiresAt,
                    isActive: url.isActive()
                }
            });

        } catch (error) {
            console.error('Get stats error:', error);
            res.status(500).json({
                success: false,
                error: 'Внутренняя ошибка сервера'
            });
        }
    }

    // Вспомогательный метод для обновления счетчика кликов
    async updateClickCount(shortCode) {
        try {
            await Url.updateOne(
                { shortCode },
                { $inc: { clicks: 1 } }
            );
        } catch (error) {
            console.error('Update click count error:', error);
        }
    }
}

module.exports = new UrlController();