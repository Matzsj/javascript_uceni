const express = require('express');
const path = require('path');
const jsondb = require('simple-json-db');

const app = express();
const port = 8000;

const db = new jsondb(path.join(__dirname, '../data/todos.json'));

function getTodos() {
    const todos = db.JSON();
    return Array.isArray(todos) ? todos : [];
}

function saveTodos(todos) {
    db.JSON(todos);
    db.sync();
}

app.use(express.json());

app.get('/api/todos', (req, res) => {
    res.json(getTodos());
});

app.post('/api/todos', (req, res) => {
    const text = req.body && typeof req.body.text === 'string' ? req.body.text.trim() : '';

    if (!text || text.length > 200) {
        return res.status(400).json({ error: 'Text úkolu musí mít 1 až 200 znaků.' });
    }

    const todos = getTodos();
    const nextId = todos.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
    const todo = { id: nextId, text, completed: false };
    todos.push(todo);
    saveTodos(todos);
    res.status(201).json(todo);
});

app.patch('/api/todos/:id', (req, res) => {
    const id = Number(req.params.id);
    const todos = getTodos();
    const todo = todos.find((item) => item.id === id);

    if (!todo) {
        return res.status(404).json({ error: 'Úkol nebyl nalezen.' });
    }

    if (!req.body || typeof req.body.completed !== 'boolean') {
        return res.status(400).json({ error: 'Stav completed musí být true nebo false.' });
    }

    todo.completed = req.body.completed;
    saveTodos(todos);
    res.json(todo);
});

app.delete('/api/todos/:id', (req, res) => {
    const id = Number(req.params.id);
    const todos = getTodos();
    const todoIndex = todos.findIndex((item) => item.id === id);

    if (todoIndex === -1) {
        return res.status(404).json({ error: 'Úkol nebyl nalezen.' });
    }

    todos.splice(todoIndex, 1);
    saveTodos(todos);
    res.status(204).end();
});

app.use(express.static(__dirname));

app.listen(port, () => {
    console.log(`Todo aplikace běží na http://localhost:${port}`);
});