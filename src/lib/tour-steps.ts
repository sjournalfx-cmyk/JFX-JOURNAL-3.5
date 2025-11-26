
import { Step } from 'react-joyride-next';

export const analyticsTourSteps: Step[] = [
    {
        target: '.add-widget-button', 
        content: "Welcome to your new customizable dashboard! Click here to add your first widget and start building your layout.",
        disableBeacon: true,
    },
    {
      target: '.edit-layout-button',
      content: 'You can always customize your dashboard layout by clicking here.',
      disableBeacon: true,
    },
    {
      target: '.reset-layout-button',
      content: 'This button will reset your layout to the default configuration.',
    },
    {
      target: '.save-layout-button',
      content: 'Once you are happy with your layout, save it here.',
    },
    {
      target: '.drag-handle',
      content: 'You can move widgets around by dragging them from the header.',
    },
    {
      target: '.react-resizable-handle',
      content: 'You can resize widgets by dragging this handle.',
    },
  ];

export const dashboardTourSteps: Step[] = [
  {
    target: '.dashboard-welcome',
    content: 'Welcome to your dashboard! This is your command center for your trading journey.',
    disableBeacon: true,
  },
  {
    target: '.key-metrics',
    content: 'Here you can see your key performance indicators at a glance.',
  },
  {
    target: '.recent-trades',
    content: 'Your most recent trades are displayed here for quick review.',
  },
  {
    target: '.add-trade-button',
    content: 'Click here to add a new trade to your journal.',
  },
];

export const journalTourSteps: Step[] = [
  {
    target: '.journal-welcome',
    content: 'This is your trading journal. Keep a detailed record of your trades to learn and improve.',
    disableBeacon: true,
  },
  {
    target: '.journal-filters',
    content: 'Filter your trades by date, symbol, strategy, and more.',
  },
  {
    target: '.trade-list',
    content: 'Your trades are listed here. Click on a trade to view its details.',
  },
  {
    target: '.add-trade-button',
    content: 'Click here to add a new trade.',
  },
];

export const backtestingTourSteps: Step[] = [
  {
    target: '.backtesting-welcome',
    content: 'Welcome to the backtesting terminal. Test your trading strategies against historical data.',
    disableBeacon: true,
  },
  {
    target: '.new-session-button',
    content: 'Click here to start a new backtesting session.',
  },
  {
    target: '.session-list',
    content: 'Your previous backtesting sessions are listed here.',
  },
];

export const settingsTourSteps: Step[] = [
  {
    target: '.settings-welcome',
    content: 'This is the settings page. Customize your profile and application settings here.',
    disableBeacon: true,
  },
  {
    target: '.profile-settings',
    content: 'Update your personal information and account settings.',
  },
  {
    target: '.application-settings',
    content: 'Customize the application to your preferences.',
  },
  {
    target: '.save-settings-button',
    content: "Don't forget to save your changes.",
  },
];
