import Image from "next/image";

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <Image
        src="/logo.png"
        alt="VeloLearn"
        width={32}
        height={32}
        className="h-8 w-8"
      />
      <span className="text-xl font-bold text-white">VeloLearn</span>
    </div>
  );
}
