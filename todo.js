function createTodoList() {
    let items = [];
    let nextId = 1;

    return {
        add(title) {
            if (!title || typeof title !== "string" || title.trim() === "") {
                throw new Error("Title cannot be empty");
            }
            const item = {
                id: nextId++,
                title: title.trim(),
                completed: false
            };
            items.push(item);
            return item.id;
        },
        complete(id) {
            const item = items.find(i => i.id === id);
            if (!item) {
                throw new Error("Item not found");
            }
            item.completed = true;
        },
        remove(id) {
            const index = items.findIndex(i => i.id === id);
            if (index === -1) {
                throw new Error("Item not found");
            }
            items.splice(index, 1);
        },
        list() {
            return [...items];
        }
    };
}

module.exports = { createTodoList };
