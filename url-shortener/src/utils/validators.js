const validator = require('validator');
const Joi = require('joi');

class UrlValidator {
    static validateUrl(url) {
        return validator.isURL(url, {
            require_protocol: true,
            require_valid_protocol: true,
            protocols: ['http', 'https']
        });
    }

    static validateCustomCode(code) {
        const schema = Joi.string()
            .pattern(/^[a-zA-Z0-9_-]+$/)
            .min(3)
            .max(20)
            .required();

        const { error } = schema.validate(code);
        return !error;
    }

    static validateCreateRequest(data) {
        const schema = Joi.object({
            originalUrl: Joi.string().uri().required(),
            customCode: Joi.string().pattern(/^[a-zA-Z0-9_-]+$/).min(3).max(20).optional(),
            expiresInDays: Joi.number().integer().min(1).max(365).optional()
        });

        return schema.validate(data);
    }
}

module.exports = UrlValidator;