const {
  ReceiveMessageCommand,
  DeleteMessageCommand,
} = require("@aws-sdk/client-sqs");
const sqs = require("./sqs");

const QUEUE_URL =
  "http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/my-first-queue";

let cnt = 0;

async function recieveMessage() {
  while (true) {
    try {
        const resp = await sqs.send(
          new ReceiveMessageCommand({
            QueueUrl: QUEUE_URL,
            MaxNumberOfMessages: 10,
            WaitTimeSeconds: 20,
          }),
        );
    
        if (!resp.Messages?.length) {
          console.log("No messages available");
        //   return;
            cnt++;
            if(cnt==3) return;
        }
    
        for (const message of resp.Messages || []) {
          try {
            const data = JSON.parse(message.Body);
      
            console.log("Processing: ", data);
            // console.log("received: ", JSON.parse(message.Body));
            // console.log("Reciept Handle:", message.ReceiptHandle);

            if(data.orderId == 3){
                throw new Error("Order processing failed");
            }
      
            await sqs.send(
              new DeleteMessageCommand({
                QueueUrl: QUEUE_URL,
                ReceiptHandle: message.ReceiptHandle,
              }),
            );
      
            console.log("message deleted");
          } catch (error) {
            console.log("Messaging processing failed:", error);
          }
        }
    } catch (error) {
        console.log("Polling failed", error);
    }
  }
}

recieveMessage();
