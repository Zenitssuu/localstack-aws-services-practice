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
} = require("../redis/idempotency");

const QUEUE_URL =
  "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/inventory-queue";

let running = true;

process.on("SIGINT", () => {
  console.log("\nShutting down inventory consumer...");
  running = false;
});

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
        })
      );

      console.log("Batch size:", response.Messages?.length || 0);

      for (const message of response.Messages || []) {
        try {
          const order = JSON.parse(message.Body);

          const claim = await claimOrder(order.orderId);

          if (claim.status === "COMPLETED") {
            console.log(`Order ${order.orderId} already completed. Skipping.`);
          } else if (claim.status === "PROCESSING") {
            console.log(`Order ${order.orderId} is being processed. Retrying later.`);
            continue;
          } else if (claim.status === "ACQUIRED") {
            try {
              console.log("Processing order:", order.orderId);
              console.log(`Checking stock for ${order.product}`);

              // Simulated inventory operation goes here.

              const completed = await completeOrder(
                order.orderId,
                claim.token
              );

              if (completed !== 1) {
                throw new Error("Lost lock before completing order");
              }

              console.log(`Order ${order.orderId} completed.`);
            } catch (error) {
              await releaseOrder(order.orderId, claim.token);
              throw error;
            }
          }

          // Delete only after completion or confirmed duplicate.
          await sqs.send(
            new DeleteMessageCommand({
              QueueUrl: QUEUE_URL,
              ReceiptHandle: message.ReceiptHandle,
            })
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
