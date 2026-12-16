const { redis, connectRedis } = require("./redis");

async function main() {
    await connectRedis();

    const response = await redis.ping();
    console.log("Redis response:", response);

    await redis.quit();
}

main();