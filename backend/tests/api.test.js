/**
 * API-тесты IT-Mentor: Node.js / Express / MongoDB (Mongoose).
 *
 * Номера сценариев API-01…API-13 совпадают с тестами Python-версии
 * (github.com/RReval102/it-mentor-platform, tests/test_api.py),
 * общий контракт — в API_TESTS.md.
 */
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

const URL = '/api/courses';
const COURSE = { title: 'MongoDB & Express', description: 'Продвинутый курс по базам данных' };
const FIELDS = ['description', 'id', 'title'];

let memoryServer;

beforeAll(async () => {
    // В CI — MongoDB из services (TEST_MONGO_URL), без неё — MongoDB в памяти
    let url = process.env.TEST_MONGO_URL;
    if (!url) {
        const { MongoMemoryServer } = require('mongodb-memory-server-core');
        memoryServer = await MongoMemoryServer.create();
        url = memoryServer.getUri('itmentor_test');
    }
    await mongoose.connect(url);
}, 120000);

// Каждый тест начинается с пустой коллекцией — тесты не зависят друг от друга
beforeEach(async () => {
    await mongoose.connection.db.dropDatabase();
});

afterAll(async () => {
    await mongoose.disconnect();
    if (memoryServer) await memoryServer.stop();
});

const create = (payload = COURSE) => request(app).post(URL).send(payload);

// Невалидный запрос: 422, ошибка в поле detail, в БД ничего не записано
async function expectRejected(response) {
    expect(response.status).toBe(422);
    expect(response.body).toHaveProperty('detail');
    const listed = await request(app).get(URL);
    expect(listed.body).toEqual([]);
}

describe('API /api/courses', () => {
    test('API-01 GET на пустой базе: 200 и пустой список', async () => {
        const response = await request(app).get(URL);

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
    });

    test('API-02 POST валидного курса: 201 и курс с присвоенным id', async () => {
        const response = await create();

        expect(response.status).toBe(201);
        expect(response.body.title).toBe(COURSE.title);
        expect(response.body.description).toBe(COURSE.description);
        // В MongoDB id — строка ObjectId из 24 hex-символов
        expect(response.body.id).toMatch(/^[0-9a-f]{24}$/);
    });

    test('API-03 Созданный курс появляется в GET с тем же id', async () => {
        const created = (await create()).body;

        const courses = (await request(app).get(URL)).body;

        expect(courses).toEqual([created]);
    });

    test('API-04 Два курса: разные id, GET отдаёт в порядке создания', async () => {
        const first = (await create({ title: 'Курс 1', description: 'Первый' })).body;
        const second = (await create({ title: 'Курс 2', description: 'Второй' })).body;

        const courses = (await request(app).get(URL)).body;

        expect(first.id).not.toBe(second.id);
        expect(courses.map((c) => c.title)).toEqual(['Курс 1', 'Курс 2']);
    });

    test('API-05 Ответы содержат ровно поля id, title, description', async () => {
        const created = (await create()).body;
        const listed = (await request(app).get(URL)).body;

        expect(Object.keys(created).sort()).toEqual(FIELDS);
        for (const course of listed) {
            expect(Object.keys(course).sort()).toEqual(FIELDS);
        }
    });

    test('API-06 Кириллица, эмодзи и спецсимволы сохраняются без искажений', async () => {
        const payload = {
            title: 'Тестирование API: «кавычки», эмодзи 🚀 & <теги>',
            description: 'строка 1\nстрока 2\t— таб и тире',
        };

        const created = (await create(payload)).body;
        const listed = (await request(app).get(URL)).body[0];

        expect(created.title).toBe(payload.title);
        expect(listed.title).toBe(payload.title);
        expect(created.description).toBe(payload.description);
        expect(listed.description).toBe(payload.description);
    });

    test('API-07 POST без title: 422, ничего не записано', async () => {
        await expectRejected(await create({ description: 'Без названия' }));
    });

    test('API-08 POST без description: 422, ничего не записано', async () => {
        await expectRejected(await create({ title: 'Без описания' }));
    });

    test('API-09 title не строка (число): 422, ничего не записано', async () => {
        await expectRejected(await create({ title: 123, description: 'Число вместо строки' }));
    });

    test('API-10 Пустой title: 422, ничего не записано', async () => {
        await expectRejected(await create({ title: '', description: 'Пустое название' }));
    });

    test('API-11 Битый JSON в теле: 422, ничего не записано', async () => {
        const response = await request(app)
            .post(URL)
            .set('Content-Type', 'application/json')
            .send('{"title": "Сломан');

        await expectRejected(response);
    });

    test('API-12 Клиентский id и лишние поля игнорируются', async () => {
        const payload = { ...COURSE, id: 999, author: 'hacker' };

        const created = (await create(payload)).body;

        expect(created.id).not.toBe(999);
        expect(created.id).not.toBe('999');
        expect(Object.keys(created).sort()).toEqual(FIELDS);
    });

    test('API-13 Ответы GET и POST отдаются как application/json', async () => {
        const postResponse = await create();
        const getResponse = await request(app).get(URL);

        expect(postResponse.headers['content-type']).toMatch(/^application\/json/);
        expect(getResponse.headers['content-type']).toMatch(/^application\/json/);
    });
});
