const {SendMessageCommand} = require("@aws-sdk/client-sqs")
const sqs = require("./sqs")

const QUEUE_URL="http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/orders.fifo"

const message = {
    orderId: 101,
    product: "laptop"
};


async function sendMessage(){

    // const items=["laptop","mobile","tv","ps5","tab","camera"]
    // for(let i=0;i<6;i++){
    //     const resp = await sqs.send(
    //         new SendMessageCommand({
    //             QueueUrl: QUEUE_URL,
    //             MessageBody: JSON.stringify({
    //                 orderId: i+1,
    //                 product: items[i%5],
    //                 quantity: (i+1)%3
    //             }),
    //             MessageGroupId: i < 3 ? "orders-A" : "orders-B",
    //         })    
    //     )
    //     console.log("Message sent:", resp.MessageId);
    // }

    for (let i = 0; i < 2; i++) {
        const resp = await sqs.send(
            new SendMessageCommand({
                QueueUrl: QUEUE_URL,
                MessageBody: JSON.stringify(message),
                MessageGroupId: "orders-A",
                MessageDeduplicationId: "order-102"
            })
        );

        console.log("Message ID:", resp.MessageId);
    }
}

sendMessage();