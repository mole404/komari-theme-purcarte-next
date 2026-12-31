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

/**
 * 解析 Logo 地址：
 * - 普通图片 URL 直接使用；
 * - Lite 的 /favicon.ico 重新拉取并按文件头包成正确的 Blob MIME，避免 image/x-icon + nosniff 时 PNG 无法显示。
 *
 * 每个 effect 拥有自己创建的 Blob URL，并在 src 变化 / 卸载时 revoke；
 * 不再使用模块级永不释放的缓存。effect 只依赖 src，Header 常驻时同一地址只拉取一次。
 */
export const useLiteLogo = (src: string) => {
  const [resolvedState, setResolvedState] = useState<{
    src: string;
    url: string | null;
  }>({ src: "", url: null });

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    const controller = new AbortController();

    if (!src) {
      setResolvedState({ src: "", url: null });
      return;
    }
    if (!isLiteFavicon(src)) {
      setResolvedState({ src, url: src });
      return;
    }

    setResolvedState({ src, url: null });

    const fetchUrl = src.includes("?") ? `${src}&v=theme-logo` : `${src}?v=theme-logo`;
    fetch(fetchUrl, { cache: "no-store", signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buffer = await res.arrayBuffer();
        if (cancelled) return;
        const mime = detectImageMime(new Uint8Array(buffer));
        if (!mime) throw new Error("Unsupported image type");
        objectUrl = URL.createObjectURL(new Blob([buffer], { type: mime }));
        setResolvedState({ src, url: objectUrl });
      })
      .catch((error) => {
        if (cancelled) return;
        if ((error as { name?: string } | null)?.name === "AbortError") return;
        // 取不到可识别的文件头时回落到原始地址，让 <img> 自己尝试；若也失败由 onError 隐藏
        setResolvedState({ src, url: src });
      });

    return () => {
      cancelled = true;
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
      }
    };
  }, [src]);

  // src 刚变化的这一帧先不暴露旧 Blob URL，避免短暂显示已被 revoke 的地址
  if (resolvedState.src === src) {
    return resolvedState.url;
  }
  return src && !isLiteFavicon(src) ? src : null;
};
