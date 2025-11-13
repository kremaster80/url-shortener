const { nanoid, customAlphabet } = require('nanoid');

class ShortCodeGenerator {
    static generateRandom() {
        // Генерация 8-символьного кода из безопасных символов
        const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
        const generate = customAlphabet(alphabet, 8);
        return generate();
    }

    static generateCustom(code) {
        // Валидация кастомного кода уже выполнена ранее
        return code.toLowerCase();
    }
}

module.exports = ShortCodeGenerator;