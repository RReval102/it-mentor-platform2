const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Контракт API общий с Python-версией (it-mentor-platform), см. API_TESTS.md:
// ответы — { id, title, description }, ошибки валидации — 422 { detail }.

const courseSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        description: { type: String, required: true },
    },
    {
        versionKey: false, // без служебного поля __v
        toJSON: {
            // наружу отдаём id вместо _id — так же, как Python-версия
            transform: (doc, ret) => ({
                id: ret._id.toString(),
                title: ret.title,
                description: ret.description,
            }),
        },
    }
);

const Course = mongoose.model('Course', courseSchema);

function validateCourse(body) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return ['Тело запроса должно быть JSON-объектом'];
    }
    const errors = [];
    if (typeof body.title !== 'string') errors.push('title: обязательное поле, строка');
    else if (body.title.length === 0) errors.push('title: не может быть пустым');
    if (typeof body.description !== 'string') errors.push('description: обязательное поле, строка');
    return errors;
}

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/courses', async (req, res) => {
    const errors = validateCourse(req.body);
    if (errors.length > 0) {
        return res.status(422).json({ detail: errors });
    }
    // Берём только известные поля: id и прочее от клиента игнорируются
    const { title, description } = req.body;
    const course = await Course.create({ title, description });
    res.status(201).json(course);
});

app.get('/api/courses', async (req, res) => {
    // Порядок создания: ObjectId растёт со временем
    const courses = await Course.find().sort({ _id: 1 });
    res.json(courses);
});

// Express 5 сам передаёт сюда ошибки из async-обработчиков
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(422).json({ detail: 'Некорректный JSON в теле запроса' });
    }
    console.error(err);
    res.status(500).json({ detail: 'Ошибка сервера' });
});

module.exports = app;
