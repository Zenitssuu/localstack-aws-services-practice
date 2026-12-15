const {
    ReceiveMessageCommand,
    DeleteMessageCommand
} = require("@aws-sdk/client-sqs");

const sqs = require("../sqs/sqs");

const QUEUE_URL =
    "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/notification-queue";

let running = true;

process.on("SIGINT", () => {
    console.log("\nShutting down inventory consumer...");
    running = false;
});

async function consume() {
    console.log("Notification consumer started...");

    while (running) {
        try {
            const response = await sqs.send(
                new ReceiveMessageCommand({
                    QueueUrl: QUEUE_URL,
                    MaxNumberOfMessages: 1,
                    WaitTimeSeconds: 20
                })
            );

            for (const message of response.Messages || []) {
                try {
                    const order = JSON.parse(message.Body);

                    console.log("Processing order:", order.orderId);
                    console.log(`Sending order confirmation for order ${order.orderId}`);

                    await sqs.send(
                        new DeleteMessageCommand({
                            QueueUrl: QUEUE_URL,
                            ReceiptHandle: message.ReceiptHandle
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

    console.log("Notification consumer stopped.");
}

consume();