const express = require('express');
const app = express();
const port = 3000;

// --- Body parsing (must be before routes) ---
app.use(express.json()); // parses application/json
app.use(express.urlencoded({ extended: true })); // parses application/x-www-form-urlencoded

// --- Simple request logger (after body parsers so req.body is available) ---
app.use((req, res, next) => {
  console.log('--- REQUEST ---');
  console.log(new Date().toISOString(), req.method, req.url);
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  console.log('---------------');
  next();
});

// In-memory book storage
let books = [];
let nextId = 1;

// Root route
app.get('/', (req, res) => {
  res.send(`
    <h2>📚 Welcome to the Book API</h2>
    <p>Use /books (GET/POST) and /books/:id (PUT/DELETE)</p>
  `);
});

// Get all books
app.get('/books', (req, res) => {
  res.json(books);
});

// Add a new book (safe destructuring)
app.post('/books', (req, res) => {
  // Prevent destructuring error when req.body is undefined
  const { title, author } = req.body || {};

  if (!title || !author) {
    return res.status(400).json({
      message: 'Title and author are required in the request body.',
      hint: 'Send JSON with Content-Type: application/json, e.g. { "title": "X", "author": "Y" }',
      receivedBody: req.body
    });
  }

  const newBook = { id: nextId++, title, author };
  books.push(newBook);
  res.status(201).json(newBook);
});

// Update a book
app.put('/books/:id', (req, res) => {
  const bookId = Number(req.params.id);
  const { title, author } = req.body || {};

  const book = books.find(b => b.id === bookId);
  if (!book) return res.status(404).json({ message: 'Book not found' });

  if (title) book.title = title;
  if (author) book.author = author;

  res.json(book);
});

// Delete a book
app.delete('/books/:id', (req, res) => {
  const bookId = Number(req.params.id);
  const idx = books.findIndex(b => b.id === bookId);
  if (idx === -1) return res.status(404).json({ message: 'Book not found' });

  const removed = books.splice(idx, 1)[0];
  res.json({ message: 'Book deleted', book: removed });
});

// Start
app.listen(port, () => {
  console.log(`✅ Server running at: http://localhost:${port}`);
});
