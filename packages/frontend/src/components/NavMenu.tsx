'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { BrandLogo } from '@/components/BrandLogo';

interface NavItem {
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { label: 'Predial', href: '/predial' },
  { label: 'Arbitrios', href: '/arbitrios' },
];

/**
 * Top navigation bar with links to the main sections.
 * Highlights the current active link based on pathname.
 */
export function NavMenu({ userName }: { userName?: string }) {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl shadow-sm shadow-slate-200/40">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <BrandLogo />
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {navItems.map((item) => (
              <Button
                key={item.href}
                variant={pathname === item.href ? 'default' : 'secondary'}
                size="sm"
                asChild
              >
                <Link href={item.href}>{item.label}</Link>
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {userName && (
            <span className="text-sm text-muted-foreground">{userName}</span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => signOut({ callbackUrl: '/login' })}
          >
            <LogOut className="mr-1 h-4 w-4" />
            Cerrar Sesión
          </Button>
        </div>
      </div>
    </nav>
  );
}
