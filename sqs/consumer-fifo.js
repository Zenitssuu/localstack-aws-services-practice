const { ReceiveMessageCommand, DeleteMessageCommand } = require("@aws-sdk/client-sqs");
const sqs = require("./sqs");

const QUEUE_URL =
  "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/orders.fifo";

async function receiveMessages() {
  const response = await sqs.send(
    new ReceiveMessageCommand({
      QueueUrl: QUEUE_URL,
      MaxNumberOfMessages: 10,
      WaitTimeSeconds: 5,
    })
  );

  for (const message of response.Messages || []) {
    console.log(JSON.parse(message.Body));
    // await sqs.send(
    //     new DeleteMessageCommand({
    //         QueueUrl: QUEUE_URL,
    //         ReceiptHandle: message.ReceiptHandle,
    //     })
    // );

    // console.log("Message deleted");
  }
}

receiveMessages();