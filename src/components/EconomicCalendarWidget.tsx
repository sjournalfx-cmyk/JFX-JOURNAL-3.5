
'use client';

import React, { useEffect, useRef, memo } from 'react';
import { ThemeType } from './ThemeSelector';

interface EconomicCalendarWidgetProps {
  theme: ThemeType;
}

function EconomicCalendarWidget({ theme }: EconomicCalendarWidgetProps) {
  const container = useRef<HTMLDivElement>(null);
  const isDark = theme === 'dark' || theme === 'ocean-deep' || theme === 'solar-flare' || theme === 'high-contrast';
  const colorTheme = isDark ? "dark" : "light";

  useEffect(() => {
    const currentContainer = container.current;
    if (!currentContainer) {
      return;
    }

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-events.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
        "colorTheme": colorTheme,
        "isTransparent": false,
        "locale": "en",
        "countryFilter": "ar,au,br,ca,cn,fr,de,in,id,it,jp,kr,mx,ru,sa,za,tr,gb,us,eu",
        "importanceFilter": "0,1",
        "width": "100%",
        "height": "100%"
    });

    // Clear previous widget before appending a new one
    while (currentContainer.firstChild) {
        currentContainer.removeChild(currentContainer.firstChild);
    }
    currentContainer.appendChild(script);

    return () => {
        if (currentContainer) {
            while (currentContainer.firstChild) {
                currentContainer.removeChild(currentContainer.firstChild);
            }
        }
    };
  }, [colorTheme]);

  return (
    <div className="tradingview-widget-container" style={{ height: '550px', width: '100%' }}>
      <div ref={container} className="tradingview-widget-container__widget" style={{ height: 'calc(100% - 32px)', width: '100%' }}></div>
    </div>
  );
}

export default memo(EconomicCalendarWidget);
