const form = document.querySelector('#todo-form');
const input = document.querySelector('#todo-input');
const list = document.querySelector('#todo-list');
const status = document.querySelector('#status');

let todos = [];

async function request(url, options) {
    const response = await fetch(url, options);
    const result = response.status === 204 ? null : await response.json();

    if (!response.ok) {
        throw new Error(result.error || 'Požadavek se nepodařilo dokončit.');
    }

    return result;
}

function renderTodos() {
    list.replaceChildren();

    for (const todo of todos) {
        const item = document.createElement('li');
        const checkbox = document.createElement('input');
        const label = document.createElement('label');
        const removeButton = document.createElement('button');

        checkbox.type = 'checkbox';
        checkbox.checked = todo.completed;
        checkbox.setAttribute('aria-label', `Označit úkol "${todo.text}" jako hotový`);
        checkbox.addEventListener('change', () => updateTodo(todo.id, checkbox.checked));

        label.textContent = todo.text;
        if (todo.completed) {
            label.style.textDecoration = 'line-through';
        }

        removeButton.type = 'button';
        removeButton.textContent = 'Smazat';
        removeButton.addEventListener('click', () => deleteTodo(todo.id));

        item.append(checkbox, label, removeButton);
        list.append(item);
    }
}

async function loadTodos() {
    try {
        todos = await request('/api/todos');
        renderTodos();
        status.textContent = '';
    } catch (error) {
        status.textContent = `Úkoly se nepodařilo načíst: ${error.message}`;
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const text = input.value.trim();

    if (!text) {
        status.textContent = 'Zadej text úkolu.';
        return;
    }

    try {
        const todo = await request('/api/todos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });
        todos.push(todo);
        renderTodos();
        input.value = '';
        status.textContent = 'Úkol byl přidán.';
        input.focus();
    } catch (error) {
        status.textContent = `Úkol se nepodařilo přidat: ${error.message}`;
    }
});

async function updateTodo(id, completed) {
    try {
        const updatedTodo = await request(`/api/todos/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed })
        });
        todos = todos.map((todo) => todo.id === id ? updatedTodo : todo);
        renderTodos();
        status.textContent = 'Úkol byl upraven.';
    } catch (error) {
        status.textContent = `Úkol se nepodařilo upravit: ${error.message}`;
        renderTodos();
    }
}

async function deleteTodo(id) {
    try {
        await request(`/api/todos/${id}`, { method: 'DELETE' });
        todos = todos.filter((todo) => todo.id !== id);
        renderTodos();
        status.textContent = 'Úkol byl smazán.';
    } catch (error) {
        status.textContent = `Úkol se nepodařilo smazat: ${error.message}`;
    }
}

loadTodos();