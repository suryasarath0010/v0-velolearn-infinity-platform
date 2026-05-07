import Image from "next/image";
import Link from "next/link";

export function Logo({ size = "default", href = "/" }: { size?: "sm" | "default" | "lg"; href?: string }) {
  const sizeMap = {
    sm: { width: 24, height: 24, className: "h-6 w-6" },
    default: { width: 32, height: 32, className: "h-8 w-8" },
    lg: { width: 48, height: 48, className: "h-12 w-12" },
  };

  const config = sizeMap[size];

  const logoImage = (
    <Image
      src="/logo.png"
      alt="VeloLearn"
      width={config.width}
      height={config.height}
      className={`${config.className} drop-shadow-lg drop-shadow-cyan-500/20`}
      priority
    />
  );

  if (size === "lg") {
    return logoImage;
  }

  return (
    <Link href={href} className="flex items-center gap-2 transition-opacity hover:opacity-80">
      {logoImage}
      <span className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
        VeloLearn
      </span>
    </Link>
  );
}
