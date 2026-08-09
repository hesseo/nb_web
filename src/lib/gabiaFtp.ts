export function buildGabiaPublicUrl(remotePath: string): string {
  const base = process.env.GABIA_IMAGE_BASE_URL!.replace(/\/$/, "");
  const encoded = remotePath
    .split("/")
    .map((seg) => (seg ? encodeURIComponent(seg) : ""))
    .join("/");
  return `${base}${encoded}`;
}

export function remotePathFromGabiaUrl(url: string): string {
  const base = process.env.GABIA_IMAGE_BASE_URL!.replace(/\/$/, "");
  const encodedPath = url.startsWith(base) ? url.slice(base.length) : new URL(url).pathname;
  return encodedPath
    .split("/")
    .map((seg) => (seg ? decodeURIComponent(seg) : ""))
    .join("/");
}
