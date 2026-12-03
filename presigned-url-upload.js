const {getSignedUrl} = require('@aws-sdk/s3-request-presigner');
const {PutObjectCommand} = require("@aws-sdk/client-s3")
const s3 = require("./s3")


async function generateUrl(){
    const command = new PutObjectCommand({
        Bucket: "my-first-bucket-localhost",
        Key: "presigned-upload.txt",
        ContentType: "text/plain"
    })

    const url = await getSignedUrl(s3,command,{
        expiresIn:3600
    })

    console.log(url)
}

generateUrl();