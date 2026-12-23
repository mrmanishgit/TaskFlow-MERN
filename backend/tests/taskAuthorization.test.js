const test = require("node:test");
const assert = require("node:assert/strict");
const Task = require("../models/Task");
const taskController = require("../controllers/taskController");

const response = () => ({
    statusCode: 200,
    payload: undefined,
    status(statusCode) {
        this.statusCode = statusCode;
        return this;
    },
    json(payload) {
        this.payload = payload;
        return this;
    }
});

const populatedQuery = (value) => ({
    populate() {
        return this;
    },
    then(resolve, reject) {
        return Promise.resolve(value).then(resolve, reject);
    }
});

test("assignees can change status but cannot edit task details", async (t) => {
    const originalFindOne = Task.findOne;
    const originalFindOneAndUpdate = Task.findOneAndUpdate;
    let updateCalled = false;

    t.after(() => {
        Task.findOne = originalFindOne;
        Task.findOneAndUpdate = originalFindOneAndUpdate;
    });

    Task.findOne = async () => ({
        _id: "task-1",
        owner: "owner-1",
        assignee: "assignee-1"
    });
    Task.findOneAndUpdate = (filter, changes) => {
        updateCalled = true;
        assert.deepEqual(filter, { _id: "task-1", assignee: "assignee-1" });
        assert.deepEqual(changes, { status: "In Progress" });
        return populatedQuery({ _id: "task-1", status: "In Progress" });
    };

    const allowedResponse = response();
    await taskController.updateTask({
        params: { id: "task-1" },
        user: { id: "assignee-1" },
        body: { status: "In Progress" }
    }, allowedResponse);

    assert.equal(allowedResponse.statusCode, 200);
    assert.equal(updateCalled, true);

    updateCalled = false;
    const deniedResponse = response();
    await taskController.updateTask({
        params: { id: "task-1" },
        user: { id: "assignee-1" },
        body: { title: "Unauthorized edit", status: "In Progress" }
    }, deniedResponse);

    assert.equal(deniedResponse.statusCode, 403);
    assert.equal(updateCalled, false);
});

test("users cannot fetch a task they neither own nor are assigned", async (t) => {
    const originalFindOne = Task.findOne;
    let lookup;

    t.after(() => {
        Task.findOne = originalFindOne;
    });

    Task.findOne = (filter) => {
        lookup = filter;
        return populatedQuery(null);
    };

    const res = response();
    await taskController.getTaskById({
        params: { id: "private-task" },
        user: { id: "other-user" }
    }, res);

    assert.deepEqual(lookup, {
        _id: "private-task",
        $or: [{ owner: "other-user" }, { assignee: "other-user" }]
    });
    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.payload, { message: "Task not found" });
});

test("owners can edit and delete their tasks", async (t) => {
    const originalFindOne = Task.findOne;
    const originalFindOneAndUpdate = Task.findOneAndUpdate;
    const originalFindOneAndDelete = Task.findOneAndDelete;
    let deleteFilter;

    t.after(() => {
        Task.findOne = originalFindOne;
        Task.findOneAndUpdate = originalFindOneAndUpdate;
        Task.findOneAndDelete = originalFindOneAndDelete;
    });

    Task.findOne = async () => ({
        _id: "task-1",
        owner: "owner-1",
        assignee: "assignee-1"
    });
    Task.findOneAndUpdate = (filter, changes) => {
        assert.deepEqual(filter, { _id: "task-1", owner: "owner-1" });
        assert.deepEqual(changes, { title: "Owner update" });
        return populatedQuery({ _id: "task-1", title: "Owner update" });
    };
    Task.findOneAndDelete = async (filter) => {
        deleteFilter = filter;
        return { _id: "task-1" };
    };

    const updateResponse = response();
    await taskController.updateTask({
        params: { id: "task-1" },
        user: { id: "owner-1" },
        body: { title: "Owner update" }
    }, updateResponse);

    assert.equal(updateResponse.statusCode, 200);

    const deleteResponse = response();
    await taskController.deleteTask({
        params: { id: "task-1" },
        user: { id: "owner-1" }
    }, deleteResponse);

    assert.deepEqual(deleteFilter, { _id: "task-1", owner: "owner-1" });
    assert.equal(deleteResponse.statusCode, 200);
});
