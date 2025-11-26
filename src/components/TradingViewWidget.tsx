
'use client';
import React, { useEffect, useRef, memo, useCallback } from 'react';
import { ThemeType } from './ThemeSelector';

interface TradingViewWidgetProps {
  theme: ThemeType;
}

function TradingViewWidget({ theme }: TradingViewWidgetProps) {
  const container = useRef<HTMLDivElement>(null);

  const isDark = theme === 'dark' || theme === 'ocean-deep' || theme === 'solar-flare' || theme === 'high-contrast';
  const colorTheme = isDark ? "dark" : "light";

  const getBackgroundColor = useCallback(() => {
    switch (theme) {
      case 'ocean-deep':
        return '#141E30';
      case 'solar-flare':
        return '#0A0A0A';
      case 'high-contrast':
        return '#000000';
      case 'dark':
        return '#131722';
      default:
        return '#FFFFFF';
    }
  }, [theme]);

  const getGridColor = useCallback(() => {
    switch (theme) {
      case 'ocean-deep':
        return 'rgba(68, 103, 153, 0.2)';
      case 'solar-flare':
        return 'rgba(255, 179, 0, 0.1)';
      case 'high-contrast':
        return 'rgba(255, 255, 255, 0.3)';
      case 'dark':
        return "rgba(255, 255, 255, 0.06)";
      default:
        return "rgba(46, 46, 46, 0.06)";
    }
  }, [theme]);

  useEffect(() => {
    const currentContainer = container.current;
    if (!currentContainer) {
      return;
    }

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
        "allow_symbol_change": true,
        "calendar": false,
        "details": true,
        "hide_side_toolbar": false,
        "hide_top_toolbar": false,
        "hide_legend": false,
        "hide_volume": true,
        "hotlist": false,
        "interval": "240",
        "locale": "en",
        "save_image": true,
        "style": "1",
        "symbol": "TICKMILL:EURUSD",
        "theme": colorTheme,
        "timezone": "Africa/Johannesburg",
        "backgroundColor": getBackgroundColor(),
        "gridColor": getGridColor(),
        "watchlist": [
          "FX:GBPUSD",
          "FX:USDJPY",
          "OANDA:GBPJPY",
          "OANDA:AUDUSD",
          "OANDA:USDCAD",
          "OANDA:NZDUSD",
          "BITSTAMP:BTCUSD",
          "BITSTAMP:ETHUSD",
          "SP:SPX",
          "TVC:VIX",
          "PEPPERSTONE:NAS100",
          "TVC:DJI",
          "FOREXCOM:GER40",
          "OANDA:XAUUSD"
        ],
        "withdateranges": true,
        "compareSymbols": [],
        "studies": [],
        "autosize": true,
        "load_last_chart": true,
        "enabled_features": ["study_templates", "drawings_toolbar"]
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
  }, [theme, colorTheme, getBackgroundColor, getGridColor]);

  return (
    <div className="tradingview-widget-container" style={{ height: "100%", width: "100%" }}>
      <div ref={container} className="tradingview-widget-container__widget" style={{ height: "calc(100% - 32px)", width: "100%" }}></div>
    </div>
  );
}

export default memo(TradingViewWidget);
