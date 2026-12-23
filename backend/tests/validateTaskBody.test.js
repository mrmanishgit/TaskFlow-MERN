const test = require("node:test");
const assert = require("node:assert/strict");
const validateTaskBody = require("../middleware/validateTaskBody");

const runValidation = (body, options) => {
    let response;
    let nextCalled = false;
    const req = { body };
    const res = {
        status(statusCode) {
            response = { statusCode };
            return this;
        },
        json(payload) {
            response.payload = payload;
            return this;
        }
    };

    validateTaskBody(options)(req, res, () => {
        nextCalled = true;
    });

    return { nextCalled, response };
};

test("accepts a valid create body with optional values omitted", () => {
    assert.deepEqual(runValidation({ title: "Plan sprint" }), {
        nextCalled: true,
        response: undefined
    });
});

test("accepts task assignment and descriptions at the model limit", () => {
    assert.equal(runValidation({
        title: "Plan sprint",
        description: "x".repeat(2000),
        assigneeEmail: "teammate@example.com"
    }).nextCalled, true);

    assert.equal(runValidation({
        title: "Plan sprint",
        assigneeEmail: ""
    }).nextCalled, true);
});

test("rejects missing, blank, non-string, and overlong titles on create", () => {
    for (const body of [{}, { title: "  " }, { title: 12 }, { title: "x".repeat(151) }]) {
        const result = runValidation(body);
        assert.equal(result.nextCalled, false);
        assert.equal(result.response.statusCode, 400);
    }

    assert.equal(runValidation({ title: `${" ".repeat(151)}Plan` }).nextCalled, true);
});

test("accepts valid partial updates, including clearing the due date", () => {
    assert.deepEqual(runValidation({ status: "Completed" }, { partial: true }), {
        nextCalled: true,
        response: undefined
    });
    assert.deepEqual(runValidation({ dueDate: null }, { partial: true }), {
        nextCalled: true,
        response: undefined
    });
});

test("rejects empty updates, non-object bodies, and unsupported fields", () => {
    for (const body of [{}, null, [], "task", { title: "A", owner: "user-1" }]) {
        const result = runValidation(body, { partial: true });
        assert.equal(result.nextCalled, false);
        assert.equal(result.response.statusCode, 400);
    }
});

test("rejects invalid field types, enum values, and dates", () => {
    const invalidBodies = [
        { title: "" },
        { description: 1 },
        { description: "x".repeat(2001) },
        { assigneeEmail: null },
        { status: "Blocked" },
        { priority: "Urgent" },
        { dueDate: "2025-02-30" },
        { dueDate: 1735689600000 }
    ];

    for (const body of invalidBodies) {
        const result = runValidation(body, { partial: true });
        assert.equal(result.nextCalled, false);
        assert.equal(result.response.statusCode, 400);
    }
});
