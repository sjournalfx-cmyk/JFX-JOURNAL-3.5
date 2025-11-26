
'use client';

import { CheckoutForm } from '@/components/CheckoutForm';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { useSearchParams } from 'next/navigation';
import React, { Suspense } from 'react';

function CheckoutPageContent() {
    const searchParams = useSearchParams();
    const plan = searchParams.get('plan') || 'Pro';
    const price = searchParams.get('price') || 'R99';
    const isYearly = searchParams.get('yearly') === 'true';

    return (
        <div className="w-full max-w-lg mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle>Complete Your Purchase</CardTitle>
                    <CardDescription>
                        You&apos;re subscribing to the <span className="font-bold text-primary">{plan}</span> plan for <span className="font-bold">{isYearly ? `${price}/yr` : `${price}/mo`}</span>.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <CheckoutForm />
                </CardContent>
            </Card>
        </div>
    )
}


export default function CheckoutPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <CheckoutPageContent />
        </Suspense>
    )
}
