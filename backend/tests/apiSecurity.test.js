const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("../server");

const startServer = async () => {
    const server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    return {
        server,
        baseUrl: `http://127.0.0.1:${server.address().port}`
    };
};

test("API responses include Helmet security headers", async (t) => {
    const { server, baseUrl } = await startServer();
    t.after(() => new Promise((resolve) => server.close(resolve)));

    const response = await fetch(baseUrl);

    assert.equal(response.status, 200);
    assert.ok(response.headers.get("content-security-policy"));
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
});

test("login and registration each enforce a per-IP request limit", async (t) => {
    const { server, baseUrl } = await startServer();
    t.after(() => new Promise((resolve) => server.close(resolve)));

    for (const path of ["/api/auth/login", "/api/auth/register"]) {
        let response;
        for (let attempt = 0; attempt < 10; attempt += 1) {
            response = await fetch(`${baseUrl}${path}`, {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: "{}"
            });
            assert.equal(response.status, 400);
        }

        response = await fetch(`${baseUrl}${path}`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: "{}"
        });
        assert.equal(response.status, 429);
        assert.ok(response.headers.get("ratelimit-limit"));
    }
});

test("malformed JSON returns 400 and oversized JSON returns 413", async (t) => {
    const { server, baseUrl } = await startServer();
    t.after(() => new Promise((resolve) => server.close(resolve)));

    const malformed = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: '{"email":'
    });
    assert.equal(malformed.status, 400);
    assert.deepEqual(await malformed.json(), { message: "Request failed" });

    const oversized = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ value: "x".repeat(33 * 1024) })
    });
    assert.equal(oversized.status, 413);
    assert.deepEqual(await oversized.json(), { message: "Request failed" });
});
