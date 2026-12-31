import { type ReactNode, useEffect, useState, useMemo } from "react";
import type { PublicInfo } from "@/types/node.d";
import { ConfigContext } from "./ConfigContext";
import { DEFAULT_CONFIG, type ConfigOptions, type SiteStatus } from "./default";
import { apiService, getWsService } from "@/services/api";
import BootScreen from "@/components/BootScreen";
import { defaultTexts, otherTexts } from "./locales";
import { mergeTexts, deepMerge } from "@/utils/localeUtils";

const LEGACY_LOGO_URL = "/assets/logo.png";

// logoUrl 留空或仍是旧版默认值时，回落到 Lite 的站点图标。
// theme_settings 来自后端 JSON，历史脏数据可能是数字/对象/null，非字符串一律按空处理，
// 不能让 .trim() 抛错导致 loadConfig 把整站误判成 private-unauthenticated。
const resolveLogoUrl = (value: unknown) => {
  const trimmed = typeof value === "string" ? value.trim() : "";
  return !trimmed || trimmed === LEGACY_LOGO_URL
    ? DEFAULT_CONFIG.logoUrl
    : trimmed;
};

// 配置提供者属性类型
interface ConfigProviderProps {
  children: ReactNode;
}

/**
 * 配置提供者组件，用于将配置传递给子组件
 */
export function ConfigProvider({ children }: ConfigProviderProps) {
  const [publicSettings, setPublicSettings] = useState<PublicInfo | null>(null);
  const [config, setConfig] = useState<ConfigOptions | null>(null);
  const [siteStatus, setSiteStatus] = useState<SiteStatus>("public");
  const [previewConfig, setPreviewConfig] =
    useState<Partial<ConfigOptions> | null>(null);
  const [, setLoading] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadConfig = async () => {
    try {
      const { status, publicInfo } = await apiService.checkSiteStatus();
      setSiteStatus(status);

      // 把旧版默认 logoUrl 归一化成 Lite 站点图标，设置面板与导出也看到同一个值
      const normalizedPublicInfo = publicInfo
        ? {
            ...publicInfo,
            theme_settings: {
              ...((publicInfo.theme_settings as Record<string, unknown>) || {}),
              logoUrl: resolveLogoUrl(
                (publicInfo.theme_settings as Record<string, unknown> | null)
                  ?.logoUrl
              ),
            },
          }
        : publicInfo;
      setPublicSettings(normalizedPublicInfo);

      let mergedConfig: ConfigOptions;
      if (normalizedPublicInfo) {
        const themeSettings =
          (normalizedPublicInfo.theme_settings as ConfigOptions) || {};
        mergedConfig = {
          ...DEFAULT_CONFIG,
          ...themeSettings,
          titleText:
            themeSettings.titleText ||
            normalizedPublicInfo.sitename ||
            DEFAULT_CONFIG.titleText,
          logoUrl: resolveLogoUrl(themeSettings.logoUrl),
        };
      } else {
        mergedConfig = DEFAULT_CONFIG;
      }
      setConfig(mergedConfig);

      // Initialize RPC
      if (mergedConfig.enableJsonRPC2Api) {
        const versionInfo = await apiService.getVersion();
        if (versionInfo && versionInfo.version) {
          const match = versionInfo.version.match(/(\d+)\.(\d+)\.(\d+)/);
          if (match) {
            const [, major, minor, patch] = match.map(Number);
            if (
              major > 1 ||
              (major === 1 && minor > 0) ||
              (major === 1 && minor === 0 && patch >= 7)
            ) {
              apiService.useRpc = true;
              getWsService().useRpc = true;
              if (import.meta.env.DEV) {
                console.log("RPC has been enabled for API and WebSocket.");
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Failed to initialize site:", error);
      setConfig(DEFAULT_CONFIG);
      setSiteStatus("private-unauthenticated");
    } finally {
      setLoading(false);
      setTimeout(() => setIsLoaded(true), 300);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const texts = useMemo(() => {
    const activeConfig = previewConfig
      ? { ...config, ...previewConfig }
      : config;
    const baseTexts = activeConfig?.customTexts
      ? mergeTexts(defaultTexts, activeConfig.customTexts)
      : defaultTexts;
    return deepMerge(baseTexts, otherTexts);
  }, [config, previewConfig]);

  const updatePreviewConfig = (newConfig: Partial<ConfigOptions>) => {
    setPreviewConfig(newConfig);
  };

  const reloadConfig = async () => {
    setLoading(true);
    await loadConfig();
  };

  const activeConfig = useMemo(
    () =>
      previewConfig
        ? { ...(config || DEFAULT_CONFIG), ...previewConfig }
        : config || DEFAULT_CONFIG,
    [config, previewConfig]
  );

  if (!isLoaded || !config) {
    return (
      <BootScreen />
    );
  }

  return (
    <ConfigContext.Provider
      value={{
        ...activeConfig,
        // 优先使用 activeConfig（含预览配置），否则预览标题会被 config 覆盖掉。
        // 但预览对象里的 titleText 经常是空串（清单默认值就是 ""，设置面板一挂载就会把
        // theme_settings 灌进 previewConfig），所以空值必须继续往下落到 config.titleText
        // —— 那才是「主题设置 → 站点标题 → 默认值」解析后的结果（见上方 loadConfig）。
        titleText:
          activeConfig.titleText ||
          config?.titleText ||
          DEFAULT_CONFIG.titleText,
        logoUrl: resolveLogoUrl(activeConfig.logoUrl ?? config?.logoUrl),
        publicSettings,
        siteStatus,
        texts,
        previewConfig,
        updatePreviewConfig,
        reloadConfig,
      }}>
      {children}
    </ConfigContext.Provider>
  );
}
