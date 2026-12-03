const { PutObjectCommand } = require('@aws-sdk/client-s3');
const fs = require("fs");
const s3 = require('./s3');


async function uploadFile(){
    const file = fs.readFileSync('test.txt');

    await s3.send(
        new PutObjectCommand({
            Bucket:"my-first-bucket-localhost",
            Key:"node-upload.txt",
            Body:file,
        })
    )
    console.log("Upload success")
}

uploadFile()