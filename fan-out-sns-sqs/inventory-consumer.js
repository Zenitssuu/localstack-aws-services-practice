const {
  ReceiveMessageCommand,
  DeleteMessageCommand,
} = require("@aws-sdk/client-sqs");

const sqs = require("../sqs/sqs");
const { connectRedis } = require("../redis/redis");
const {
  claimOrder,
  completeOrder,
  releaseOrder,
  renewOrderLock,
} = require("../redis/idempotency");

const QUEUE_URL =
  "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/inventory-queue";

let running = true;

process.on("SIGINT", () => {
  console.log("\nShutting down inventory consumer...");
  running = false;
});

function startHeartbeat(orderId, token) {
  let lockLost = false;
  let renewing = false;

  const interval = setInterval(async () => {
    if (renewing || lockLost) return;

    renewing = true;

    try {
      const renewed = await renewOrderLock(orderId, token);

      if (renewed !== 1) {
        lockLost = true;
        console.error(`Lost lock for order ${orderId}`);
        clearInterval(interval);
      } else {
        console.log(`Lock renewed for order ${orderId}`);
      }
    } catch (error) {
      console.error(`Lock renewal failed for order ${orderId}:`, error);
    } finally {
      renewing = false;
    }
  }, 20_000);

  return {
    stop: () => clearInterval(interval),
    isLockLost: () => lockLost,
  };
}

async function consume() {
  await connectRedis();
  console.log("Inventory consumer started...");

  while (running) {
    try {
      const response = await sqs.send(
        new ReceiveMessageCommand({
          QueueUrl: QUEUE_URL,
          MaxNumberOfMessages: 10,
          WaitTimeSeconds: 20,
        }),
      );

      console.log("Batch size:", response.Messages?.length || 0);

      for (const message of response.Messages || []) {
        try {
          const order = JSON.parse(message.Body);

          const claim = await claimOrder(order.orderId);

          if (claim.status === "COMPLETED") {
            console.log(`Order ${order.orderId} already completed. Skipping.`);
          } else if (claim.status === "PROCESSING") {
            console.log(
              `Order ${order.orderId} is being processed. Retrying later.`,
            );
            continue;
          } else if (claim.status === "ACQUIRED") {
            const heartbeat = startHeartbeat(order.orderId, claim.token);

            try {
              console.log("Processing order:", order.orderId);
              console.log(`Checking stock for ${order.product}`);

              // Simulated inventory operation goes here.

              if (heartbeat.isLockLost()) {
                throw new Error(
                  "Lock ownership lost. Aborting order processing.",
                );
              }

              const completed = await completeOrder(order.orderId, claim.token);

              if (completed !== 1) {
                throw new Error("Lost lock before completing order");
              }

              console.log(`Order ${order.orderId} completed.`);
            } catch (error) {
              await releaseOrder(order.orderId, claim.token);
              throw error;
            } finally {
              heartbeat.stop();
            }
          }

          // Delete only after completion or confirmed duplicate.
          await sqs.send(
            new DeleteMessageCommand({
              QueueUrl: QUEUE_URL,
              ReceiptHandle: message.ReceiptHandle,
            }),
          );

          console.log("Message deleted");
        } catch (error) {
          console.error("Message processing failed:", error);
        }
      }
    } catch (error) {
      console.error("Polling failed:", error);
    }
  }

  console.log("Inventory consumer stopped.");
}

consume();
