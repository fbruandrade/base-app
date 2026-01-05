import { S3Client, PutObjectCommand, CreateBucketCommand, HeadBucketCommand, PutBucketPolicyCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

const s3Client = new S3Client({
  endpoint: process.env.S3_ENDPOINT || "http://localhost:9000",
  region: process.env.S3_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID || "minioadmin",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "minioadmin",
  },
  forcePathStyle: true, // Necessário para o Minio
});

async function ensureBucketExists(bucketName: string) {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: bucketName }));
  } catch (error: any) {
    if (error.name === "NotFound" || error.$metadata?.httpStatusCode === 404) {
      console.log(`Bucket ${bucketName} não encontrado. Criando...`);
      await s3Client.send(new CreateBucketCommand({ Bucket: bucketName }));
      
      // Configurar política pública para leitura
      const policy = {
        Version: "2012-10-17",
        Statement: [
          {
            Effect: "Allow",
            Principal: "*",
            Action: ["s3:GetObject"],
            Resource: [`arn:aws:s3:::${bucketName}/*`],
          },
        ],
      };

      await s3Client.send(
        new PutBucketPolicyCommand({
          Bucket: bucketName,
          Policy: JSON.stringify(policy),
        })
      );
      console.log(`Política de acesso público configurada para o bucket ${bucketName}.`);
    } else {
      throw error;
    }
  }
}

export async function uploadFile(file: Buffer, fileName: string, contentType: string, cacheControl: string = "public, max-age=31536000, immutable") {
  const bucketName = process.env.S3_BUCKET_NAME!;

  await ensureBucketExists(bucketName);
  
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: fileName,
    Body: file,
    ContentType: contentType,
    CacheControl: cacheControl,
  });

  await s3Client.send(command);

  return `${process.env.S3_PUBLIC_URL}/${fileName}`;
}

export async function deleteFile(fileName: string) {
  const bucketName = process.env.S3_BUCKET_NAME!;

  try {
    const command = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: fileName,
    });

    await s3Client.send(command);
    return true;
  } catch (error) {
    console.error(`Erro ao deletar arquivo ${fileName}:`, error);
    return false;
  }
}
