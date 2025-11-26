
'use client';

import React, { useEffect, useRef, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ThemeType } from '../ThemeSelector';

interface EconomicCalendarWidgetProps {
  theme: ThemeType;
}

function EconomicCalendarWidget({ theme }: EconomicCalendarWidgetProps) {
  const container = useRef<HTMLDivElement>(null);
  const isDark = theme === 'dark' || theme === 'ocean-deep';
  const colorTheme = isDark ? "dark" : "light";

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-events.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      "colorTheme": colorTheme,
      "isTransparent": true,
      "locale": "en",
      "countryFilter": "ar,au,br,ca,cn,fr,de,in,id,it,jp,kr,mx,ru,sa,za,tr,gb,us,eu",
      "importanceFilter": "0,1",
      "width": "100%",
      "height": "100%"
    });

    const currentContainer = container.current;
    if (currentContainer) {
        while (currentContainer.firstChild) {
            currentContainer.removeChild(currentContainer.firstChild);
        }
        currentContainer.appendChild(script);
    }

    return () => {
        if (currentContainer) {
            while (currentContainer.firstChild) {
                currentContainer.removeChild(currentContainer.firstChild);
            }
        }
    };
  }, [colorTheme]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Economic Calendar</CardTitle>
      </CardHeader>
      <CardContent className="h-[550px]">
        <div className="tradingview-widget-container h-full" ref={container}>
          <div className="tradingview-widget-container__widget h-full"></div>
        </div>
      </CardContent>
    </Card>
  );
}

export default memo(EconomicCalendarWidget);
