import { useEffect, useState } from "react";

const isLiteFavicon = (src: string) => /^\/favicon\.ico(\?|$)/.test(src.trim());

// Lite 的站点图标统一以 /favicon.ico 提供，但 Content-Type 固定是 image/x-icon，
// 用户上传 PNG 时会被 nosniff 拦下导致 <img> 无法解码；这里按文件头重新包一层 MIME。
const detectImageMime = (bytes: Uint8Array): string | null => {
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
    return "image/gif";
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  if (
    bytes[0] === 0x00 &&
    bytes[1] === 0x00 &&
    bytes[2] === 0x01 &&
    bytes[3] === 0x00
  ) {
    return "image/x-icon";
  }
  if (bytes[0] === 0x42 && bytes[1] === 0x4d) {
    return "image/bmp";
  }
  const head = new TextDecoder()
    .decode(bytes.slice(0, 512))
    .trimStart()
    .toLowerCase();
  if (head.startsWith("<svg") || head.startsWith("<?xml")) {
    return "image/svg+xml";
  }
  return null;
};

const cache = new Map<string, Promise<string>>();

const loadLiteLogo = (src: string): Promise<string> => {
  const existing = cache.get(src);
  if (existing) return existing;

  const fetchUrl = src.includes("?")
    ? `${src}&v=theme-logo`
    : `${src}?v=theme-logo`;
  const promise = fetch(fetchUrl, { cache: "no-store" })
    .then(async (res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buffer = await res.arrayBuffer();
      const mime = detectImageMime(new Uint8Array(buffer));
      if (!mime) throw new Error("Unsupported image type");
      return URL.createObjectURL(new Blob([buffer], { type: mime }));
    })
    .catch((error) => {
      cache.delete(src);
      throw error;
    });

  cache.set(src, promise);
  return promise;
};

export const useLiteLogo = (src: string) => {
  const [resolved, setResolved] = useState<string | null>(() =>
    src && !isLiteFavicon(src) ? src : null
  );

  useEffect(() => {
    let cancelled = false;

    if (!src) {
      setResolved(null);
      return;
    }
    if (!isLiteFavicon(src)) {
      setResolved(src);
      return;
    }

    setResolved(null);
    loadLiteLogo(src)
      .then((url) => {
        if (!cancelled) setResolved(url);
      })
      .catch(() => {
        if (!cancelled) setResolved(src);
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  return resolved;
};
