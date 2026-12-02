import Image from "next/image";

export default function ProductImage({
  src,
  alt,
  sizes = "(max-width: 768px) 50vw, 300px",
  className = "",
}) {
  return (
    <div className={`relative aspect-square overflow-hidden rounded-lg bg-gray-100 ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-gray-400">
          No image
        </div>
      )}
    </div>
  );
}