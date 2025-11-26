
export interface TutorialStep {
    id: string;
    title: string;
    content: string;
    type: 'info' | 'quiz' | 'action';
    quizQuestion?: string;
    quizOptions?: string[];
    correctAnswer?: number;
    actionLabel?: string;
    imageUrl?: string;
}

export interface Tutorial {
    id: string;
    title: string;
    description: string;
    steps: TutorialStep[];
    category: string;
    estimatedTime: number; // in minutes
}

export const tutorials: Record<string, Tutorial> = {
    'dashboard': {
        id: 'dashboard-overview',
        title: 'Dashboard Overview',
        description: 'Get acquainted with your main trading dashboard.',
        category: 'Getting Started',
        estimatedTime: 2,
        steps: [
            {
                id: 'step-1',
                title: 'Welcome to Your Dashboard',
                content: 'This is your central hub for everything related to your trading journal. Here you can see a high-level overview of your performance.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/dash1/800/600',
            },
            {
                id: 'step-2',
                title: 'Key Metrics',
                content: 'The cards at the top show your most important metrics like Win Rate, Total P/L, and more. Keep an eye on these to gauge your daily performance.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/dash2/800/600',
            },
            {
                id: 'step-3',
                title: 'Weekly Performance',
                content: 'The weekly performance chart gives you a day-by-day breakdown of your P/L for the current week.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/dash3/800/600',
            }
        ]
    },
    'analytics': {
        id: 'analytics-deep-dive',
        title: 'Analytics Deep Dive',
        description: 'Understand how to use the analytics page to find insights.',
        category: 'Analysis',
        estimatedTime: 5,
        steps: [
            {
                id: 'step-1',
                title: 'Filtering Your Data',
                content: 'Use the filters at the top to narrow down your trades by timeframe, currency pair, or strategy. This helps you analyze specific segments of your trading.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/analytics1/800/600',
            },
            {
                id: 'step-2',
                title: 'Performance Overview',
                content: 'This section shows high-level metrics like Net Return, Winrate, and your JFX Score, which is a proprietary score of your overall performance.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/analytics2/800/600',
            },
            {
                id: 'step-3',
                title: 'Equity Curve',
                content: 'The Equity Curve visualizes your account balance over time. An upward sloping curve indicates consistent profitability.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/analytics3/800/600',
            },
            {
                id: 'step-4',
                title: 'Symbol & Directional Analysis',
                content: 'This area breaks down your performance by currency pair and whether you went long or short. It helps you find which pairs and directions you trade best.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/analytics4/800/600',
            }
        ]
    },
    'log-trade': {
        id: 'logging-trades',
        title: 'How to Log a Trade',
        description: 'Learn the best practices for logging your trades effectively.',
        category: 'Core Skills',
        estimatedTime: 3,
        steps: [
          {
            id: 'step-1',
            title: 'Fill in the Details',
            content: 'The form is split into four steps. Start by filling in the basic info. The more detail you provide, the better the AI insights will be.',
            type: 'info',
            imageUrl: 'https://picsum.photos/seed/logtrade1/800/600',
          },
          {
            id: 'step-2',
            title: 'Analysis and Review',
            content: 'The final step is crucial. Reflect on your mindset and how well you followed your plan. This is key for improving discipline.',
            type: 'info',
            imageUrl: 'https://picsum.photos/seed/logtrade2/800/600',
          },
          {
            id: 'step-3',
            title: 'Use the AI Importer',
            content: "Have a screenshot of your trades from MT4/5? Use the 'AI Importer' button to automatically extract and log them.",
            type: 'info',
            imageUrl: 'https://picsum.photos/seed/logtrade3/800/600',
          }
        ]
    },
     'trade-history': {
        id: 'trade-history-nav',
        title: 'Navigating Your Trade History',
        description: 'Learn how to efficiently review and manage your past trades.',
        category: 'Core Skills',
        estimatedTime: 2,
        steps: [
            {
                id: 'step1',
                title: 'Filtering and Searching',
                content: 'Use the search bar and filters to quickly find specific trades. You can filter by outcome (win/loss) or by the trading strategy you used.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/history1/800/600',
            },
            {
                id: 'step2',
                title: 'Viewing Trade Details',
                content: 'Click on any trade in the list to open a detailed view. This side panel shows all the information you logged, including your notes and psychological state.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/history2/800/600',
            },
            {
                id: 'step3',
                title: 'Bulk Actions',
                content: 'Use the checkboxes to select multiple trades. You can then delete them or mark them for review all at once.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/history3/800/600',
            },
        ],
    },
    'charts': {
        id: 'charts-tutorial',
        title: 'Using Advanced Charts',
        description: 'Leverage charting tools and your own rules to make better decisions.',
        category: 'Tools',
        estimatedTime: 3,
        steps: [
            {
                id: 'step1',
                title: 'Live Market Data',
                content: 'This page features a TradingView widget with live market data. You can use all of TradingView\'s drawing tools and indicators here.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/charts1/800/600',
            },
            {
                id: 'step2',
                title: 'Your Trading Rules',
                content: 'Toggle "Show My Rules" to see a list of the active trading rules you\'ve created in the "Notes & Rules" section. This keeps your plan front and center.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/charts2/800/600',
            },
            {
                id: 'step3',
                title: 'Pre-Trade Checklist',
                content: 'Before entering a trade, run your pre-trade checklist. This ensures you have confirmed all the conditions of your trading plan.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/charts3/800/600',
            },
        ],
    },
    'ai-insights': {
        id: 'ai-insights-tutorial',
        title: 'Unlocking AI Insights',
        description: 'Discover how to use AI to get a deeper understanding of your trading habits.',
        category: 'AI Features',
        estimatedTime: 2,
        steps: [
            {
                id: 'step1',
                title: 'Generate Analysis',
                content: 'Click the "Analyze My Journal" button. The AI will read through all your logged trades to find patterns.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/ai1/800/600',
            },
            {
                id: 'step2',
                title: 'Review Your Report',
                content: 'The AI provides a detailed report covering your strengths, weaknesses, and an overall assessment. It also gives you specific, actionable steps for improvement.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/ai2/800/600',
            },
             {
                id: 'step3',
                title: 'Simple vs. Deep',
                content: 'Use the toggle to switch between a quick, high-level summary (Simple) and a more comprehensive report (Deep).',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/ai3/800/600',
            },
        ],
    },
    'notes-rules': {
        id: 'notes-rules-tutorial',
        title: 'Building Your Knowledge Base',
        description: 'Organize your trading plan, rules, and observations.',
        category: 'Core Skills',
        estimatedTime: 4,
        steps: [
            {
                id: 'step1',
                title: 'Different Note Types',
                content: 'You can create Notes, Rules, Checklists, or Observations. Use the filter tabs to switch between them.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/notes1/800/600',
            },
            {
                id: 'step2',
                title: 'Making Rules Active',
                content: 'When you create a Rule or Checklist, you can mark it as "active". Active rules and checklists will appear on the Charts page to guide your trading.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/notes2/800/600',
            },
            {
                id: 'step3',
                title: 'Diagram Your Rules',
                content: 'Switch to the "Diagrams" tab to create visual flowcharts of your trading rules using Mermaid syntax. You can even use AI to generate them from a text prompt.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/notes3/800/600',
            },
             {
                id: 'step4',
                title: 'Create Data Tables',
                content: 'The "Tables" tab lets you create structured tables to organize any kind of data, like correlation matrices or backtesting results.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/notes4/800/600',
            },
        ],
    },
    'annotate': {
        id: 'annotate-tutorial',
        title: 'Annotating Your Charts',
        description: 'Mark up your trade screenshots to analyze your execution.',
        category: 'Tools',
        estimatedTime: 3,
        steps: [
            {
                id: 'step1',
                title: 'Load an Image',
                content: 'Click the image icon in the toolbar to upload a chart screenshot. You can also load previously saved annotations.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/anno1/800/600',
            },
            {
                id: 'step2',
                title: 'Use the Toolbar',
                content: 'The toolbar contains tools to draw shapes, lines, arrows, and text. Use the "select" tool to move, resize, or delete objects.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/anno2/800/600',
            },
            {
                id: 'step3',
                title: 'Save and Export',
                content: 'You can save your annotated chart to your account to review later, or export it as a PNG image to share.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/anno3/800/600',
            },
        ],
    },
    'discipline': {
        id: 'discipline-tutorial',
        title: 'Mastering Trading Discipline',
        description: 'Use these tools to monitor and improve your trading psychology and discipline.',
        category: 'Analysis',
        estimatedTime: 3,
        steps: [
            {
                id: 'step1',
                title: 'The Tilt Score',
                content: 'Your Tilt Score is a measure of your emotional discipline, based on your mindset and adherence ratings. A higher score is better!',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/disc1/800/600',
            },
            {
                id: 'step2',
                title: 'Key Insights & Warnings',
                content: 'The AI automatically detects patterns like revenge trading or FOMO and calculates their financial impact. Pay close attention to these warnings.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/disc2/800/600',
            },
            {
                id: 'step3',
                title: 'P/L by Mindset',
                content: 'These charts show you how much you profit or lose when you trade with a certain mindset (e.g., confident vs. anxious). This helps you understand which emotional states are costing you money.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/disc3/800/600',
            },
        ],
    },
    'goals-targets': {
        id: 'goals-targets-tutorial',
        title: 'Setting and Tracking Goals',
        description: 'Define what you want to achieve and track your progress.',
        category: 'Core Skills',
        estimatedTime: 2,
        steps: [
            {
                id: 'step1',
                title: 'Create a New Goal',
                content: 'Click "New Goal" and define your target. This can be a specific P/L amount you want to reach.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/goals1/800/600',
            },
            {
                id: 'step2',
                title: 'Activate Your Goal',
                content: 'You can have multiple goals, but only one can be "active" at a time. Your dashboard will track your progress towards your active goal automatically.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/goals2/800/600',
            },
            {
                id: 'step3',
                title: 'Link to a Strategy',
                content: 'You can optionally link a goal to a specific trading strategy to see how well that strategy is contributing to your target.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/goals3/800/600',
            },
        ],
    },
    'calendar': {
        id: 'calendar-tutorial',
        title: 'Using the Trade Calendar',
        description: 'Visualize your trading activity over time.',
        category: 'Analysis',
        estimatedTime: 1,
        steps: [
            {
                id: 'step1',
                title: 'At a Glance',
                content: 'The calendar colors each day based on your performance: green for profitable days, red for losing days. This gives you a quick visual summary of your month.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/cal1/800/600',
            },
            {
                id: 'step2',
                title: 'Daily Summary',
                content: 'Each day shows your total net P/L and the number of trades you took. This helps you identify patterns, like over-trading on losing days.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/cal2/800/600',
            },
        ],
    },
    'profile': {
        id: 'profile-tutorial',
        title: 'Managing Your Profile',
        description: 'Configure your account and preferences.',
        category: 'Getting Started',
        estimatedTime: 2,
        steps: [
            {
                id: 'step1',
                title: 'Personal and Trading Info',
                content: 'Set your name, avatar, and starting account balance here. You can lock your trading settings to prevent accidental changes.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/prof1/800/600',
            },
            {
                id: 'step2',
                title: 'AI Usage',
                content: 'This section shows how many AI credits you have for the day. Credits are used for features like the AI Importer and AI Insights.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/prof2/800/600',
            },
            {
                id: 'step3',
                title: 'Notification Preferences',
                content: 'Customize which notifications you want to receive, such as trade alerts or weekly performance summaries.',
                type: 'info',
                imageUrl: 'https://picsum.photos/seed/prof3/800/600',
            },
        ],
    },
};
