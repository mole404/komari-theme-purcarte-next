import { forwardRef } from "react";
import { useLocale } from "@/config/hooks";
import { Card } from "../ui/card";
import { useIsMobile } from "@/hooks/useMobile";

const Footer = forwardRef<
  HTMLElement,
  {
    isSettingsOpen: boolean;
  }
>(({ isSettingsOpen }, ref) => {
  const { t } = useLocale();
  const isMobile = useIsMobile();
  return (
    <footer
      ref={ref}
      className="bottom-0 left-0 right-0 flex z-10 mb-4 w-(--main-width) max-w-screen-2xl mx-auto"
      style={{
        right: isSettingsOpen && !isMobile ? "var(--setting-width)" : "0",
      }}>
      <Card className="p-2 w-full flex items-center justify-center inset-shadow-sm inset-shadow-(color:--accent-a4)">
        <p className="flex justify-center text-sm text-secondary-foreground theme-text-shadow whitespace-pre">
          {t("footer.poweredBy")}{" "}
          <a
            href="https://github.com/komari-monitor/komari"
            target="_blank"
            rel="noopener noreferrer"
            className="text-(--accent-11) hover:text-(--accent-12) hover:underline underline-offset-4 transition-colors">
            Komari Monitor
          </a>
          {" | "}
          {t("footer.themeBy")}{" "}
          <a
            href="https://github.com/mole404/komari-theme-purcarte-next"
            target="_blank"
            rel="noopener noreferrer"
            className="text-(--accent-11) hover:text-(--accent-12) hover:underline underline-offset-4 transition-colors">
            Purcarte Next
          </a>
        </p>
      </Card>
    </footer>
  );
});

export default Footer;
