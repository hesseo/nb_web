import "dotenv/config";
import { config as loadEnvLocal } from "dotenv";
loadEnvLocal({ path: ".env.local" });

import { Client } from "basic-ftp";

const path = process.argv[2] ?? "/";

const client = new Client();
try {
  await client.access({
    host: process.env.GABIA_FTP_HOST,
    port: Number(process.env.GABIA_FTP_PORT) || 21,
    user: process.env.GABIA_FTP_USER,
    password: process.env.GABIA_FTP_PASSWORD,
  });

  async function listRecursive(dir) {
    const items = await client.list(dir);
    for (const item of items) {
      const fullPath = `${dir}/${item.name}`.replace(/\/+/g, "/");
      if (item.isDirectory) {
        console.log(`[DIR]  ${fullPath}`);
        await listRecursive(fullPath);
      } else {
        console.log(`[FILE] ${fullPath}  (${item.size} bytes)`);
      }
    }
  }

  await listRecursive(path);
} catch (err) {
  console.error("FTP_ERROR:", err.message);
} finally {
  client.close();
}
