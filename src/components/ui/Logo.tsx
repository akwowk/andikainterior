import { siteConfig } from '@/lib/siteConfig';

interface LogoProps {
  tone?: 'dark' | 'light';
  href?: string;
}

export default function Logo({ tone = 'dark', href = '#top' }: LogoProps) {
  const [firstWord, ...restWords] = siteConfig.name.split(' ');
  const rest = restWords.join(' ');

  return (
    <a href={href} className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-base font-extrabold ${
          tone === 'light' ? 'bg-sage-300 text-brand-900' : 'bg-brand-700 text-white'
        }`}
        aria-hidden="true"
      >
        A
      </span>
      <span className="leading-none">
        <span
          className={`block font-display text-[17px] font-bold tracking-tight ${
            tone === 'light' ? 'text-white' : 'text-ink-900'
          }`}
        >
          {firstWord}
        </span>
        {rest && (
          <span
            className={`mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em] ${
              tone === 'light' ? 'text-brand-100' : 'text-ink-500'
            }`}
          >
            {rest}
          </span>
        )}
      </span>
    </a>
  );
}