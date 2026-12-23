const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const authController = require("../controllers/authController");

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

test("registration enforces bcrypt password bounds", async (t) => {
    const originalCreate = User.create;
    const originalHash = bcrypt.hash;
    let createCalled = false;
    let hashCalled = false;

    t.after(() => {
        User.create = originalCreate;
        bcrypt.hash = originalHash;
    });

    User.create = async () => {
        createCalled = true;
    };
    bcrypt.hash = async () => {
        hashCalled = true;
    };

    for (const password of ["short7", "🙂".repeat(19)]) {
        const res = response();
        await authController.register({
            body: { name: "Test User", email: "test@example.com", password }
        }, res);

        assert.equal(res.statusCode, 400);
    }
    assert.equal(createCalled, false);
    assert.equal(hashCalled, false);
});

test("registration hashes the password and returns only public user fields", async (t) => {
    const originalCreate = User.create;
    const originalHash = bcrypt.hash;
    let created;
    let hashArguments;

    t.after(() => {
        User.create = originalCreate;
        bcrypt.hash = originalHash;
    });

    bcrypt.hash = async (...args) => {
        hashArguments = args;
        return "bcrypt-hash";
    };
    User.create = async (data) => {
        created = data;
        return {
            _id: "user-1",
            name: data.name,
            email: data.email,
            password: data.password
        };
    };

    const res = response();
    await authController.register({
        body: {
            name: "  Test User ",
            email: "  TEST@example.com ",
            password: "correct horse"
        }
    }, res);

    assert.equal(res.statusCode, 201);
    assert.deepEqual(hashArguments, ["correct horse", 12]);
    assert.deepEqual(created, {
        name: "Test User",
        email: "test@example.com",
        password: "bcrypt-hash"
    });
    assert.deepEqual(res.payload, {
        user: { id: "user-1", name: "Test User", email: "test@example.com" }
    });
});

test("duplicate registration responds with conflict", async (t) => {
    const originalCreate = User.create;
    const originalHash = bcrypt.hash;

    t.after(() => {
        User.create = originalCreate;
        bcrypt.hash = originalHash;
    });

    bcrypt.hash = async () => "bcrypt-hash";
    User.create = async () => {
        throw Object.assign(new Error("duplicate"), { code: 11000 });
    };

    const res = response();
    await authController.register({
        body: {
            name: "Test User",
            email: "test@example.com",
            password: "correct horse"
        }
    }, res);

    assert.equal(res.statusCode, 409);
    assert.deepEqual(res.payload, { message: "Email already registered" });
});

test("invalid login credentials return a generic unauthorized response", async (t) => {
    const originalFindOne = User.findOne;
    const originalCompare = bcrypt.compare;
    let lookup;

    t.after(() => {
        User.findOne = originalFindOne;
        bcrypt.compare = originalCompare;
    });

    const user = {
        _id: "user-1",
        name: "Test User",
        email: "test@example.com",
        password: "bcrypt-hash"
    };
    User.findOne = (query) => {
        lookup = query;
        return { select: async () => user };
    };
    bcrypt.compare = async () => false;

    const res = response();
    await authController.login({
        body: { email: " TEST@example.com ", password: "wrong password" }
    }, res);

    assert.deepEqual(lookup, { email: "test@example.com" });
    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.payload, { message: "Invalid email or password" });
});

test("successful login returns a signed one-hour token", async (t) => {
    const originalFindOne = User.findOne;
    const originalCompare = bcrypt.compare;
    const originalSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = "test-secret-for-jwt";

    t.after(() => {
        User.findOne = originalFindOne;
        bcrypt.compare = originalCompare;
        if (originalSecret === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = originalSecret;
    });

    const user = {
        _id: "user-1",
        name: "Test User",
        email: "test@example.com",
        password: "bcrypt-hash"
    };
    User.findOne = () => ({ select: async () => user });
    bcrypt.compare = async (password, hash) => password === "correct horse" && hash === "bcrypt-hash";

    const res = response();
    await authController.login({
        body: { email: "test@example.com", password: "correct horse" }
    }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(jwt.verify(res.payload.token, process.env.JWT_SECRET).id, "user-1");
    assert.deepEqual(res.payload.user, {
        id: "user-1",
        name: "Test User",
        email: "test@example.com"
    });
});
