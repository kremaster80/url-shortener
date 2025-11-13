const redis = require('redis');

class RedisClient {
    constructor() {
        this.client = redis.createClient({
            url: process.env.REDIS_URL || 'redis://localhost:6379'
        });

        this.client.on('error', (err) => console.log('Redis Client Error', err));
        this.client.on('connect', () => console.log('Redis Client Connected'));

        this.client.connect();
    }

    async set(key, value, expiration = 3600) {
        await this.client.set(key, value, {
            EX: expiration
        });
    }

    async get(key) {
        return await this.client.get(key);
    }

    async del(key) {
        await this.client.del(key);
    }

    async exists(key) {
        return await this.client.exists(key);
    }
}

module.exports = new RedisClient();