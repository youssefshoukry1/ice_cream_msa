const imageWidths = [240, 320, 480, 640, 750, 960, 1200, 1440];

export const splitPhotoSizes = "(max-width: 650px) calc(100vw - clamp(40px, 8vw, 128px)), min(638px, 44vw)";

export default function CatalogPhoto({product, sizes, priority, alt, ...imageProps}) {
  if (!product?.image) return null;

  const dimensions = product.image.match(/-(\d+)x(\d+)\.[a-z]+$/i);
  const width = Number(dimensions?.[1]) || 960;
  const height = Number(dimensions?.[2]) || 960;
  const limit = Math.min(width, imageWidths.at(-1));
  const candidates = [...imageWidths.filter(size => size < limit), limit];
  const imageUrl = size => `${product.image}?w=${size}&auto=format`;

  return <img
    src={imageUrl(Math.min(640, limit))}
    srcSet={candidates.map(size => `${imageUrl(size)} ${size}w`).join(", ")}
    sizes={sizes}
    width={width}
    height={height}
    alt={alt ?? product.name}
    loading={priority ? "eager" : "lazy"}
    fetchPriority={priority}
    {...imageProps}
  />;
}
