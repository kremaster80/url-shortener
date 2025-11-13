# URL Shortener API Documentation

## Base URL
`http://localhost:3000`

## Endpoints

### Create Short URL
**POST** `/api/url/shorten`

Request body:
```json
{
    "originalUrl": "https://example.com",
    "customCode": "optional-custom-code",
    "expiresInDays": 30
}