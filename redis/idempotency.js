const crypto = require("crypto");
const { redis } = require("./redis");

async function claimOrder(orderId) {
    const completedKey = `order:${orderId}:completed`;
    const lockKey = `order:${orderId}:lock`;

    // Already processed?
    const completed = await redis.get(completedKey);

    if (completed) {
        return { status: "COMPLETED" };
    }

    // Generate unique ownership token
    const token = crypto.randomUUID();

    const result = await redis.set(lockKey, token, {
        NX: true,
        EX: 60
    });

    if (result === null) {
        return { status: "PROCESSING" };
    }

    return { status: "ACQUIRED", token };
}

async function completeOrder(orderId, token) {
    const lockKey = `order:${orderId}:lock`;
    const completedKey = `order:${orderId}:completed`;

    const script = `
        if redis.call("GET", KEYS[1]) == ARGV[1] then
            redis.call("SET", KEYS[2], "1", "EX", 86400)
            redis.call("DEL", KEYS[1])
            return 1
        end
        return 0
    `;

    return await redis.eval(script, {
        keys: [lockKey, completedKey],
        arguments: [token]
    });
}

async function releaseOrder(orderId, token) {
    const lockKey = `order:${orderId}:lock`;

    const script = `
        if redis.call("GET", KEYS[1]) == ARGV[1] then
            return redis.call("DEL", KEYS[1])
        end
        return 0
    `;

    return await redis.eval(script, {
        keys: [lockKey],
        arguments: [token]
    });
}

async function renewOrderLock(orderId, token) {
    const lockKey = `order:${orderId}:lock`;

    const script = `
        if redis.call("GET", KEYS[1]) == ARGV[1] then
            return redis.call("EXPIRE", KEYS[1], ARGV[2])
        end
        return 0
    `;

    return await redis.eval(script, {
        keys: [lockKey],
        arguments: [token, "60"]
    });
}

module.exports = { claimOrder, completeOrder, releaseOrder, renewOrderLock };