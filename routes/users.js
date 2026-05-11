const express = require('express');
const router = express.Router();
const pool = require('../db'); 

router.post('/register', async (req, res) => {
    try {
        const { fio, email, login, password, role } = req.body;
        const result = await pool.query(
            'INSERT INTO users (fio, email, login, password, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, fio, email, role;',
            [fio, email, login, password, role]
        );
        res.status(201).json({ message: 'Регистрация успешна', user: result.rows[0] });
    } catch (error) {
        if (error.code === '23505') return res.status(400).json({ error: 'Логин или Email уже заняты' });
        res.status(500).json({ error: 'Ошибка регистрации' });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { login, password } = req.body;
        const result = await pool.query(
            'SELECT id, fio, email, role FROM users WHERE login = $1 AND password = $2',
            [login, password]
        );
        
        if (!result.rows[0]) return res.status(401).json({ message: 'Неверный логин или пароль' });
        
        res.status(200).json({ message: 'Успешный вход', user: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка авторизации' });
    }
});
// Получение списка всех пользователей
router.get('/users', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, fio, email, role, created_at FROM users ORDER BY id ASC'
        );
        
        res.status(200).json({ 
            count: result.rowCount, 
            users: result.rows 
        });
    } catch (error) {
        console.error('Ошибка при получении пользователей:', error);
        res.status(500).json({ error: 'Ошибка сервера при загрузке пользователей' });
    }
});

module.exports = router;