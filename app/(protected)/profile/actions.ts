"use server";

import { uploadFile, deleteFile } from "@/lib/s3";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function uploadProfilePicture(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || !session.user) {
    throw new Error("Não autorizado");
  }

  const file = formData.get("file") as File;
  if (!file) {
    throw new Error("Nenhum arquivo enviado");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const fileName = `profile/${session.user.id}-${Date.now()}-${file.name}`;
  const contentType = file.type;

  try {
    // Busca o usuário para ver se já tem uma imagem
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { image: true },
    });

    const imageUrl = await uploadFile(buffer, fileName, contentType);

    // Atualiza o usuário no banco de dados
    await prisma.user.update({
      where: { id: session.user.id },
      data: { image: imageUrl },
    });

    // Se já existia uma imagem e era do nosso S3, tenta deletar a antiga
    if (user?.image && user.image.startsWith(process.env.S3_PUBLIC_URL!)) {
      const oldKey = user.image.replace(`${process.env.S3_PUBLIC_URL}/`, "");
      await deleteFile(oldKey);
    }

    return { success: true, imageUrl };
  } catch (error) {
    console.error("Erro no upload:", error);
    return { success: false, error: "Falha ao fazer upload da imagem" };
  }
}
