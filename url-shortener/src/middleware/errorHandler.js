const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    // MongoDB duplicate key error
    if (err.code === 11000) {
        return res.status(409).json({
            success: false,
            error: 'Короткий код уже существует'
        });
    }

    // MongoDB validation error
    if (err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map(error => error.message);
        return res.status(400).json({
            success: false,
            error: errors.join(', ')
        });
    }

    // Default error
    res.status(500).json({
        success: false,
        error: 'Внутренняя ошибка сервера'
    });
};

module.exports = errorHandler;