type ClaraMonogramProps = {
  className?: string;
  title?: string;
};

export function ClaraMonogram({ className = '', title = 'CLARA' }: ClaraMonogramProps) {
  const decorative = title === '';

  return (
    <img
      src="/brand/clara-seal.svg"
      className={`rounded-full object-cover ${className}`.trim()}
      alt={decorative ? '' : title}
      aria-hidden={decorative ? true : undefined}
      decoding="async"
      loading="eager"
      draggable={false}
    />
  );
}
