const { SNSClient } = require("@aws-sdk/client-sns");

const sns = new SNSClient({
    region: "us-east-1",
    endpoint: "http://localhost:4566",
    credentials: {
        accessKeyId: "test",
        secretAccessKey: "test"
    }
});

module.exports = sns;