const { PutObjectCommand } = require("@aws-sdk/client-s3");
const s3 = require("./s3");
const fs = require("fs");

async function deleteFile() {
    const stream = fs.createReadStream("test.txt");
    await s3.send(
        new PutObjectCommand({
        Bucket: "my-first-bucket-localhost",
        Key: "stream-upload.txt",
        Body: stream,
        }),
    );

    console.log("Stream upload successful");
}

deleteFile();
