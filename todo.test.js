const assert = require("node:assert/strict");
const test = require("node:test");
const { createTodoList } = require("./todo");

test("createTodoList adds items and lists them", () => {
    const todo = createTodoList();
    assert.deepEqual(todo.list(), []);

    const id1 = todo.add("First todo");
    const id2 = todo.add("Second todo");

    const items = todo.list();
    assert.equal(items.length, 2);
    assert.equal(items[0].title, "First todo");
    assert.equal(items[0].completed, false);
    assert.equal(items[1].title, "Second todo");
    assert.equal(items[1].completed, false);
});

test("add throws an error on empty or invalid titles", () => {
    const todo = createTodoList();
    assert.throws(() => todo.add(""), {
        message: "Title cannot be empty",
    });
    assert.throws(() => todo.add("   "), {
        message: "Title cannot be empty",
    });
    assert.throws(() => todo.add(null), {
        message: "Title cannot be empty",
    });
});

test("complete marks an item as completed", () => {
    const todo = createTodoList();
    const id = todo.add("Task to complete");
    todo.complete(id);
    
    const items = todo.list();
    assert.equal(items[0].completed, true);
});

test("complete throws an error for unknown IDs", () => {
    const todo = createTodoList();
    assert.throws(() => todo.complete(999), {
        message: "Item not found",
    });
});

test("remove deletes an item", () => {
    const todo = createTodoList();
    const id = todo.add("Task to remove");
    assert.equal(todo.list().length, 1);

    todo.remove(id);
    assert.deepEqual(todo.list(), []);
});

test("remove throws an error for unknown IDs", () => {
    const todo = createTodoList();
    assert.throws(() => todo.remove(999), {
        message: "Item not found",
    });
});
