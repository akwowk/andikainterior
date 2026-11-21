import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: 'left' | 'center';
  dark?: boolean;
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  dark = false,
}: SectionHeadingProps) {
  const alignment = align === 'center' ? 'mx-auto text-center' : '';
  return (
    <div className={`max-w-2xl ${alignment}`}>
      <p className={`text-sm font-semibold uppercase tracking-[0.18em] ${dark ? 'text-wood-300' : 'text-wood-600'}`}>
        {eyebrow}
      </p>
      <h2
        className={`mt-4 text-3xl font-bold leading-tight md:text-4xl md:leading-[1.25] lg:text-[2.75rem] lg:leading-[1.2] ${
          dark ? 'text-white' : 'text-forest-900'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p className={`mt-5 text-base leading-relaxed md:text-lg ${dark ? 'text-forest-100/90' : 'text-stone-600'}`}>
          {description}
        </p>
      )}
    </div>
  );
}
