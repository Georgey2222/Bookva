const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const db = new Database(
    path.join(__dirname, 'database', 'bookva.db')
);

app.use('/css', express.static(path.join(__dirname, '../css')));
app.use('/img', express.static(path.join(__dirname, '../img')));
app.use('/JS', express.static(path.join(__dirname, '../JS')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

app.get('/api/books', (req, res) => {
    const books = db.prepare(`
        SELECT
            Books.id,
            Books.title,
            Books.short_title,
            Books.price,
            Books.year,
            Authors.name AS author,
            Categories.name AS category
        FROM Books
        JOIN Authors ON Books.author_id = Authors.id
        JOIN Categories ON Books.category_id = Categories.id
    `).all();

    res.json(books);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started on port ${PORT}`);
});