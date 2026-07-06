import * as React from 'react';

import { cn } from '@/lib/utils';

import Image from 'next/image';

export function BrandLogo({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="relative h-14 w-14 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm shadow-slate-200/40">
        <Image
          src="/logo-salas.jpg"
          alt="Logo Salas"
          fill
          className="object-cover"
          sizes="56px"
        />
      </div>
      <div className="flex flex-col leading-tight">
        <span className="text-xs font-semibold uppercase tracking-[0.28em] text-secondary">
          Municipalidad Distrital de Salas Guadalupe
        </span>
        <span className="text-base font-semibold text-foreground">MASIVO MDSG</span>
      </div>
    </div>
  );
}
