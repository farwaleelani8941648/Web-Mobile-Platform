import { writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { existsSync } from 'node:fs';

const UPLOAD_DIR = join(process.cwd(), 'src', 'img');
const BASE_URL = "/img"; 

export async function uploadImage(
  fileBuffer: Buffer,
  filename: string,
  mimeType = "image/png"
): Promise<string> {
  const filePath = join(UPLOAD_DIR, filename);
  const dirPath = dirname(filePath);

  try {
    if (!existsSync(dirPath)) {
      await mkdir(dirPath, { recursive: true });
    }

    await writeFile(filePath, fileBuffer);

    return `${BASE_URL}/${filename.replace(/\\/g, '/')}`;
  } catch (error) {
    console.error("Local storage error:", error);
    throw new Error("Failed to save image locally");
  }
}