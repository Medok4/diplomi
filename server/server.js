const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 3001;
const JWT_SECRET = 'SECRET_KEY_3313'

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Настройка Multer для сохранения файлов
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueName + path.extname(file.originalname));
    }
});
const upload = multer({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
    fileFilter: (req, file, cb) => {
        const allowed = /jpeg|jpg|png|gif|webp/;
        const ext = allowed.test(path.extname(file.originalname).toLowerCase());
        const mime = allowed.test(file.mimetype);
        if (ext && mime) return cb(null, true);
        cb(new Error('Только изображения (jpg, png, gif, webp)'));
    }
});

const pool = new Pool({
  user: 'postgres',       
  host: 'localhost',
  database: 'examtest',     
  password: 'HELP5509', 
  port: 5432,
});

async function createAdminIfNotExists() {
    try {
        const adminEmail = process.env.ADMIN_EMAIL || 'admin134@gmail.com';
        const adminUsername = process.env.ADMIN_USERNAME || 'admin1';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

        const existingAdmin = await pool.query('SELECT * FROM users WHERE email = $1', [adminEmail]);
        if (existingAdmin.rows.length > 0) {
            console.log('👤 Администратор уже существует');
            return;
        }

        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        await pool.query(
            'INSERT INTO users (username, email, password, role) VALUES ($1, $2, $3, $4)',
            [adminUsername, adminEmail, hashedPassword, 'admin']
        );
        console.log(`✅ Администратор создан: ${adminEmail} (пароль: ${adminPassword})`);
    } catch (error) {
        console.error('❌ Ошибка при создании администратора:', error);
    }
}

createAdminIfNotExists();


// API: загрузка изображения
app.post('/api/upload', upload.single('image'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Файл не загружен' });
    }
    const url = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({ url });
});

// API: создать статью
app.post('/api/articles', async (req, res) => {
    const { title, description, type, content, cover } = req.body;
    if (!title || !description || !type || !content || !cover) {
        return res.status(400).json({ error: 'все поля обязательны' });
    }
    try {
        const result = await pool.query(
            'INSERT INTO news_articles (title, description, type, content, cover) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [title, description, type, content, cover]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка БД' });
    }
});

// API: получить все статьи (для списка)
app.get('/api/articles', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM news_articles');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка БД' });
    }
});

// API: получить одну статью
app.get('/api/articles/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM news_articles WHERE id = $1', [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Не найдено' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка БД' });
    }
});

// API: создать игру
app.post('/api/games', async (req, res) => {
    const { title, description, content, cover } = req.body;
    if (!title || !description || !content || !cover) {
        return res.status(400).json({ error: 'все поля обязательны' });
    }
    try {
        const result = await pool.query(
            'INSERT INTO games (title, description, content, cover) VALUES ($1, $2, $3, $4) RETURNING *',
            [title, description, content, cover]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка БД' });
    }
});

// API: получить все игры (для списка)
app.get('/api/games', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM games');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка БД' });
    }
});

// API: получить одну игру
app.get('/api/games/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM games WHERE id = $1', [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Не найдено' });
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Ошибка БД' });
    }
});



// Middleware для проверки JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Токен не предоставлен' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Недействительный токен' });
    req.user = user;
    next();
  });
};

// API: удалить статью (только для админа)
app.delete('/api/articles/:id', authenticateToken, async (req, res) => {
    const { id } = req.params;
    
    // Проверяем, админ ли пользователь
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещён' });
    }

    try {
        const result = await pool.query('DELETE FROM news_articles WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Статья не найдена' });
        }
        res.json({ message: 'Статья удалена', article: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка БД' });
    }
});

// API: обновить статью (только админ)
app.put('/api/articles/:id', authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { title, description, type, content, cover } = req.body;

    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещён' });
    }
    if (!title || !description || !type || !content || !cover) {
        return res.status(400).json({ error: 'Все поля обязательны' });
    }

    try {
        const result = await pool.query(
            `UPDATE news_articles 
             SET title = $1, description = $2, type = $3, content = $4, cover = $5 
             WHERE id = $6 RETURNING *`,
            [title, description, type, content, cover, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Статья не найдена' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка БД' });
    }
});

// API: удалить игру (только для админа)
app.delete('/api/games/:id', authenticateToken, async (req, res) => {
    const { id } = req.params;
    
    // Проверяем, админ ли пользователь
    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещён' });
    }

    try {
        const result = await pool.query('DELETE FROM games WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Статья не найдена' });
        }
        res.json({ message: 'Статья удалена', article: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка БД' });
    }
});

// API: обновить игру (только админ)
app.put('/api/games/:id', authenticateToken, async (req, res) => {
    const { id } = req.params;
    const { title, description, content, cover } = req.body;

    if (req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещён' });
    }
    if (!title || !description || !content || !cover) {
        return res.status(400).json({ error: 'Все поля обязательны' });
    }

    try {
        const result = await pool.query(
            `UPDATE games 
             SET title = $1, description = $2, content = $3, cover = $4 
             WHERE id = $5 RETURNING *`,
            [title, description, content, cover, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Статья не найдена' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка БД' });
    }
});

// Получить отзывы для статьи
app.get('/api/reviews/:articleId', async (req, res) => {
    const { articleId } = req.params;
    try {
        const result = await pool.query(
            'SELECT * FROM reviews WHERE article_id = $1 ORDER BY created_at DESC',
            [articleId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка БД' });
    }
});

// Добавить отзыв стать (только для авторизованных)
app.post('/api/reviews', authenticateToken, async (req, res) => {
    const { article_id, review_text } = req.body;
    const user_id = req.user.id;
    const username = req.user.username;

    if (!article_id || !review_text || review_text.trim() === '') {
        return res.status(400).json({ error: 'Текст отзыва обязателен' });
    }

    try {
        const result = await pool.query(
            'INSERT INTO reviews (article_id, user_id, username, review_text) VALUES ($1, $2, $3, $4) RETURNING *',
            [article_id, user_id, username, review_text.trim()]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка сохранения отзыва' });
    }
});

// Получить отзывы для игры
app.get('/api/reviews_game/:gameId', async (req, res) => {
    const { gameId } = req.params;
    try {
        const result = await pool.query(
            'SELECT * FROM reviews_game WHERE game_id = $1 ORDER BY created_at DESC',
            [gameId]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка БД' });
    }
});

// Добавить отзыв игры (только для авторизованных)
app.post('/api/reviews_game', authenticateToken, async (req, res) => {
    const { game_id, review_text } = req.body;
    const user_id = req.user.id;
    const username = req.user.username;

    if (!game_id || !review_text || review_text.trim() === '') {
        return res.status(400).json({ error: 'Текст отзыва обязателен' });
    }

    try {
        const result = await pool.query(
            'INSERT INTO reviews_game (game_id, user_id, username, review_text) VALUES ($1, $2, $3, $4) RETURNING *',
            [game_id, user_id, username, review_text.trim()]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Ошибка сохранения отзыва' });
    }
});


// Регистрация
app.post('/api/register', async (req, res) => {
  const { username, password, email } = req.body;

  if (!username || !password || !email) {
    return res.status(400).json({ message: 'Имя пользователя и пароль обязательны' });
  }

  try {
    // Проверка существования пользователя
    const existingUser = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'Пользователь уже существует' });
    }

    // Хеширование пароля
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Создание пользователя с ролью "user"
    const result = await pool.query(
      'INSERT INTO users (username, password, email, role) VALUES ($1, $2, $3, $4)',
      [username, hashedPassword, email, 'user']
    );
    
    const newUser = result.rows[0];
    res.status(201).json({ message: 'Пользователь зарегистрирован', user: newUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Авторизация (логин)
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Почта и пароль обязательны' });
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ message: 'Неверные учетные данные' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Неверные учетные данные' });
    }

    // Создание JWT
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '2m' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

// Получение данных текущего пользователя (по токену) (Не факт что потребуется)
app.get('/api/me', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, username, role, email FROM users WHERE id = $1', [req.user.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});



