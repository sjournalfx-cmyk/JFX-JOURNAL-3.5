
'use client';
import React, { useEffect, useRef, memo } from 'react';
import { ThemeType } from './ThemeSelector';

interface NewsWidgetProps {
  theme: ThemeType;
}

function NewsWidget({ theme }: NewsWidgetProps) {
  const container = useRef<HTMLDivElement>(null);
  const isDark = theme === 'dark' || theme === 'ocean-deep' || theme === 'solar-flare' || theme === 'high-contrast';
  const colorTheme = isDark ? "dark" : "light";

  useEffect(() => {
       const currentContainer = container.current;
       if (!currentContainer) {
         return;
       }

       const script = document.createElement("script");
       script.src = "https://s3.tradingview.com/external-embedding/embed-widget-timeline.js";
       script.type = "text/javascript";
       script.async = true;
       script.innerHTML = JSON.stringify({
         "displayMode": "adaptive",
         "feedMode": "all_symbols",
         "colorTheme": colorTheme,
         "isTransparent": false,
         "locale": "en",
         "width": "100%",
         "height": 550
       });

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
      <div ref={container} className="tradingview-widget-container__widget"></div>
    </div>
  );
}

export default memo(NewsWidget);
