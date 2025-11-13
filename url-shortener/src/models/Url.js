const mongoose = require('mongoose');
const { nanoid } = require('nanoid');

const urlSchema = new mongoose.Schema({
    originalUrl: {
        type: String,
        required: true,
        trim: true
    },
    shortCode: {
        type: String,
        required: true,
        unique: true,
        default: () => nanoid(8)
    },
    clicks: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    expiresAt: {
        type: Date,
        default: () => new Date(+new Date() + 30 * 24 * 60 * 60 * 1000) // 30 дней
    },
    createdBy: {
        type: String,
        default: 'anonymous'
    }
});

// Индекс для быстрого поиска по shortCode
urlSchema.index({ shortCode: 1 });
// Индекс TTL для автоматического удаления просроченных URL
urlSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Метод для проверки активности ссылки
urlSchema.methods.isActive = function() {
    return this.expiresAt > new Date();
};

// Статический метод для поиска по shortCode
urlSchema.statics.findByCode = function(shortCode) {
    return this.findOne({ shortCode });
};

module.exports = mongoose.model('Url', urlSchema);