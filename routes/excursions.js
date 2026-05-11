const express = require('express');
const router = express.Router();
const pool = require('../db'); 

// Получаем каталог птиц (вместо локаций)
router.get('/birds', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM birds');
        res.status(200).json({ count: result.rowCount, data: result.rows });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при загрузке каталога птиц' });
    }
});

// Получаем расписание экскурсий с названиями птиц и ФИО гидов
router.get('/excursions', async (req, res) => {
    try {
        const query = `
            SELECT 
                e.id AS excursion_id,
                e.schedule_time,
                b.title AS bird_name,
                u.fio AS guide_name
            FROM excursions e
            JOIN birds b ON e.bird_id = b.id
            JOIN users u ON e.guide_id = u.id
        `;
        const result = await pool.query(query);
        res.status(200).json({ count: result.rowCount, excursions: result.rows });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при загрузке экскурсий' });
    }
});

module.exports = router;