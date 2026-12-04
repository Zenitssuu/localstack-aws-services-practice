const { GetObjectCommand } = require('@aws-sdk/client-s3');
const fs = require("fs");
const s3 = require('./s3');


async function downloadFile(){
    const resp = await s3.send(
        new GetObjectCommand({
            Bucket: "my-first-bucket-localhost",
            Key: "presigned-upload.txt",
        })
    )

    const file = await resp.Body.transformToByteArray();
    fs.writeFileSync("downloaded-presigned.txt",file);

    console.log("donwloaded successfully")
}

downloadFile()