const {S3Client} = require('@aws-sdk/client-s3')

const s3 = new S3Client({
    region:"ap-south-1",
    endpoint:"http://localhost:4566",
    credentials:{
        accessKeyId:"test",
        secretAccessKey:"test",
    },
    forcePathStyle:true
})

module.exports = s3