
const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'bookva.db'));

db.pragma('foreign_keys = ON');

db.exec(`
    CREATE TABLE IF NOT EXISTS Authors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        country TEXT
    );

    CREATE TABLE IF NOT EXISTS Categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS Books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author_id INTEGER NOT NULL,
        category_id INTEGER NOT NULL,
        description TEXT,
        price REAL,
        year INTEGER,
        rating REAL,
        FOREIGN KEY (author_id) REFERENCES Authors(id),
        FOREIGN KEY (category_id) REFERENCES Categories(id)
    );
`);

module.exports = db;
