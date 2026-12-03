const { GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner")
const s3 = require('./s3');


async function generateUrl(){
    const command = new GetObjectCommand({
        Bucket: "my-first-bucket-localhost",
        Key: "stream-upload.txt",
    })

    const url = await getSignedUrl(s3,command,{
        expiresIn: 3600,
    })

    console.log(url)
}

generateUrl()