import Image from "next/image";
import { adminIcons, type AdminIconName } from "@/config/admin/icons";
export function AdminIcon({ name }: { name: AdminIconName }) {
  const [file, width, height] = adminIcons[name];
  return (
    <span className="admin-icon" aria-hidden="true">
      <Image
        src={`/svg/admin/${file}.svg`}
        alt=""
        width={width}
        height={height}
        style={{ width, height }}
        unoptimized
      />
    </span>
  );
}
