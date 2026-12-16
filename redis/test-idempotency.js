const { redis, connectRedis } = require("./redis");

async function main() {
    await connectRedis();

    const key = "order:501:processed";

    const first = await redis.set(key, "1", {
        NX: true,
        EX: 60
    });

    const second = await redis.set(key, "1", {
        NX: true,
        EX: 60
    });

    console.log("First attempt:", first);
    console.log("Second attempt:", second);

    await redis.quit();
}

main();