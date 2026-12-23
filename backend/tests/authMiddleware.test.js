const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");
const auth = require("../middleware/auth");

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

test("missing bearer token is rejected", () => {
    const res = response();
    let nextCalled = false;

    auth({ headers: {} }, res, () => {
        nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.payload, { message: "Authentication required" });
    assert.equal(nextCalled, false);
});

test("expired bearer token is rejected", (t) => {
    const originalSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = "test-secret-for-jwt";
    t.after(() => {
        if (originalSecret === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = originalSecret;
    });

    const token = jwt.sign({ id: "user-1" }, process.env.JWT_SECRET, { expiresIn: -1 });
    const res = response();
    let nextCalled = false;

    auth({ headers: { authorization: `Bearer ${token}` } }, res, () => {
        nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.payload, { message: "Invalid or expired session" });
    assert.equal(nextCalled, false);
});
