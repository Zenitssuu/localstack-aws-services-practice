const {SendMessageCommand} = require("@aws-sdk/client-sqs")
const sqs = require("./sqs")

const QUEUE_URL="http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/my-first-queue"

async function sendMessage(){

    const items=["laptop","mobile","tv","ps5","tab","camera"]
    for(let i=0;i<10;i++){
        const resp = await sqs.send(
            new SendMessageCommand({
                QueueUrl: QUEUE_URL,
                MessageBody: JSON.stringify({
                    orderId: i+1,
                    product: items[i%5],
                    quantity: (i+1)%3
                })
            })    
        )
        console.log("Message sent:", resp.MessageId);
    }
}

sendMessage();