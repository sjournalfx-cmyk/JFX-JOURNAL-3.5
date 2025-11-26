
'use client';

import React, { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { usePrevious } from '@/hooks/use-previous';

const BreadcrumbsComponent = () => {
  const pathname = usePathname();
  const previousPathname = usePrevious(pathname);
  const pathSegments = pathname.split('/').filter(Boolean);

  const formatSegment = (segment: string) => {
    return segment
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };
  
  const getHref = (index: number) => `/${pathSegments.slice(0, index + 1).join('/')}`;

  // Handle welcome flow specifically
  if (pathSegments[0] === 'welcome') {
      const welcomeBase = { name: 'Welcome', href: '/welcome/choose-plan' };
      const steps = [
          { name: 'Choose Plan', path: 'choose-plan'},
          { name: 'Checkout', path: 'checkout' },
      ];
      const currentStepIndex = steps.findIndex(step => step.path === pathSegments[1]);

      return (
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={welcomeBase.href}>{welcomeBase.name}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {currentStepIndex > -1 && steps.slice(0, currentStepIndex + 1).map((step, index) => (
                <React.Fragment key={step.path}>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        {index === currentStepIndex ? (
                            <BreadcrumbPage>{step.name}</BreadcrumbPage>
                        ) : (
                             <BreadcrumbLink asChild>
                                <Link href={`/welcome/${step.path}`}>{step.name}</Link>
                            </BreadcrumbLink>
                        )}
                    </BreadcrumbItem>
                </React.Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      )
  }


  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/">Dashboard</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {pathSegments.map((segment, index) => {
          const isLast = index === pathSegments.length - 1;
          const href = getHref(index);
          
          if (segment === 'dashboard' || segment === '') return null;

          return (
            <React.Fragment key={href}>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{formatSegment(segment)}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={href}>{formatSegment(segment)}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
};

// Wrap with Suspense to prevent build errors with Next.js App Router
const Breadcrumbs = () => (
  <Suspense fallback={null}>
    <BreadcrumbsComponent />
  </Suspense>
);


export default Breadcrumbs;
