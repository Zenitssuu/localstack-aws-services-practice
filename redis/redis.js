const { createClient } = require("redis");

const redis = createClient({
    url: "redis://localhost:6379"
});

redis.on("error", (err) => {
    console.error("Redis Client Error:", err);
});

async function connectRedis() {
    await redis.connect();
    console.log("Redis connected");
}

module.exports = { redis, connectRedis };