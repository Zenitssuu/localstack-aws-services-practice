const { PublishCommand } = require("@aws-sdk/client-sns");
const sns = require("./sns");

const TOPIC_ARN = "arn:aws:sns:us-east-1:000000000000:my-first-topic";

async function publishOrders() {
    for (let i = 1; i <= 5; i++) {
        const order = {
            eventType: "OrderCreated",
            orderId: 500 + i,
            product: "Laptop",
            quantity: i,
            amount: 65000 * i
        };

        const response = await sns.send(
            new PublishCommand({
                TopicArn: TOPIC_ARN,
                Message: JSON.stringify(order)
            })
        );

        console.log(`Published order ${order.orderId}:`, response.MessageId);
    }
}

publishOrders();