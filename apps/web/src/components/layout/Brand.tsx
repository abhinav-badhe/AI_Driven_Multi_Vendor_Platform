import { cn } from '../../lib/utils';

export function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <span
      className={cn(
        'flex w-fit items-center gap-2 text-lg font-bold leading-none tracking-[-0.045em] max-[360px]:gap-1.5 max-[360px]:text-[15px]',
        inverse ? 'text-white' : 'text-foreground',
      )}
    >
      <img
        src="/vendorsphere.svg"
        alt=""
        width={34}
        height={34}
        className={cn('rounded-full max-[360px]:size-7', inverse && 'ring-1 ring-white/30')}
      />
      <span>
        Vendor
        <span className={inverse ? 'text-emerald-200' : 'text-primary-hover dark:text-primary'}>
          Sphere
        </span>
      </span>
    </span>
  );
}
