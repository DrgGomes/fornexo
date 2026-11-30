/** Extrai o ID e a resourcekey de qualquer link de arquivo do Google Drive. */
export function driveFile(url: string): { id: string; key: string | null } | null {
  const m =
    url.match(/drive\.google\.com\/(?:a\/[^/]+\/)?(?:file\/d\/|open\?(?:[^#]*&)?id=|uc\?(?:[^#]*&)?id=|thumbnail\?(?:[^#]*&)?id=)([\w-]{10,})/) ??
    url.match(/drive\.usercontent\.google\.com\/(?:download|u\/\d+\/uc)\?(?:[^#]*&)?id=([\w-]{10,})/) ??
    url.match(/(?:lh3\.googleusercontent\.com|lh3\.google\.com(?:\/u\/\d+)?)\/d\/([\w-]{10,})/);
  if (!m) return null;
  const key = url.match(/[?&]resourcekey=([\w-]+)/)?.[1] ?? null;
  return { id: m[1], key };
}

/** URL direta de imagem do Drive, com largura opcional (redimensionada pelo proprio Google). */
export function driveImageUrl(f: { id: string; key: string | null }, width?: number) {
  return `https://lh3.googleusercontent.com/d/${f.id}${width ? `=w${Math.round(width)}` : ""}${f.key ? `?resourcekey=${f.key}` : ""}`;
}

export function driveThumbUrl(f: { id: string; key: string | null }, width: number) {
  return `https://drive.google.com/thumbnail?id=${f.id}&sz=w${Math.round(width)}${f.key ? `&resourcekey=${f.key}` : ""}`;
}

export function isDriveFolder(url: string) {
  return /drive\.google\.com\/drive\/(?:u\/\d+\/)?folders\//.test(url);
}

/** Converte links de compartilhamento (Google Drive, Dropbox) em link direto de imagem. */
export function normalizeImageUrl(raw: string): string | null {
  const url = raw.trim();
  // foto enviada sem armazenamento externo (ambiente local)
  if (/^\/api\/files\/[\w-]+$/.test(url)) return url;
  if (!/^https?:\/\//i.test(url)) return null;
  if (isDriveFolder(url)) return null;
  const drive = driveFile(url);
  if (drive) return driveImageUrl(drive);
  if (/dropbox\.com/.test(url)) return url.replace(/[?&]dl=0/, "").replace(/\?$/, "") + (url.includes("?") && !/[?&]dl=0/.test(url) ? "&raw=1" : "?raw=1");
  return url;
}

export function parseImageList(text: string): string[] {
  const out: string[] = [];
  for (const part of text.split(/[\s,;]+/)) {
    const n = normalizeImageUrl(part);
    if (n && !out.includes(n)) out.push(n);
  }
  return out;
}

/** Link de pasta (Drive, Dropbox, OneDrive, WeTransfer...) usado no botao "Baixar todas". */
export function normalizeFolderUrl(raw: string | null | undefined): string | null {
  const url = (raw ?? "").trim();
  if (!url) return null;
  if (!/^https:\/\/[^\s]+$/i.test(url) || url.length > 1000) return null;
  return url;
}
