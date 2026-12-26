export default function Logo({ compact = false, className = "", alt = "" }) {
  const size = compact ? "h-9 w-9" : "h-9 w-9 md:h-11 md:w-11";
  return <img src="/brand/ball.svg" alt={alt} width="44" height="44"
    className={`shrink-0 object-contain ${size} ${className}`} />;
}
