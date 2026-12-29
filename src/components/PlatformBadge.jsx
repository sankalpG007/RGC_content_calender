import { Instagram, Youtube, Linkedin, Facebook } from "lucide-react";
import { getPlatformMeta } from "../config";

const ICONS = {
  Instagram,
  YouTube: Youtube,
  LinkedIn: Linkedin,
  Facebook,
};

export function PlatformIcon({ platform, className = "w-3.5 h-3.5" }) {
  const Icon = ICONS[platform] || Instagram;
  return <Icon className={className} />;
}

export default function PlatformBadge({ platform, compact = false }) {
  const meta = getPlatformMeta(platform);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-medium ${meta.badge} ${
        compact ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs"
      }`}
    >
      <PlatformIcon platform={platform} className={compact ? "w-2.5 h-2.5" : "w-3 h-3"} />
      {!compact && <span>{meta.label}</span>}
    </span>
  );
}
