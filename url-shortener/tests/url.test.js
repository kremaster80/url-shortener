const request = require('supertest');
const app = require('../src/app');
const Url = require('../src/models/Url');

describe('URL Shortener API', () => {
    beforeEach(async () => {
        await Url.deleteMany({});
    });

    describe('POST /api/url/shorten', () => {
        it('should create a short URL', async () => {
            const response = await request(app)
                .post('/api/url/shorten')
                .send({
                    originalUrl: 'https://example.com'
                })
                .expect(201);

            expect(response.body.success).toBe(true);
            expect(response.body.data.originalUrl).toBe('https://example.com');
            expect(response.body.data.shortCode).toBeDefined();
        });

        it('should return error for invalid URL', async () => {
            const response = await request(app)
                .post('/api/url/shorten')
                .send({
                    originalUrl: 'invalid-url'
                })
                .expect(400);

            expect(response.body.success).toBe(false);
        });
    });

    describe('GET /:shortCode', () => {
        it('should redirect to original URL', async () => {
            // Сначала создаем ссылку
            const createResponse = await request(app)
                .post('/api/url/shorten')
                .send({
                    originalUrl: 'https://example.com'
                });

            const shortCode = createResponse.body.data.shortCode;

            // Тестируем редирект
            await request(app)
                .get(`/${shortCode}`)
                .expect(302)
                .expect('Location', 'https://example.com');
        });
    });
});