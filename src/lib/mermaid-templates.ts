
export interface MermaidTemplate {
    name: string;
    description: string;
    code: string;
    category: 'Beginner' | 'Advanced' | 'AI-Assisted';
}

export const diagramTemplates: MermaidTemplate[] = [
    {
        name: 'Entry Decision Flow',
        description: 'Captures the boolean checks a trader uses to enter a position.',
        code: `flowchart LR
  Start["Start"]
  Check50EMA["50EMA Check"]
  CheckRSI["RSI Check"]
  NoSetup["No Setup"]
  EnterLong["Enter Long"]
  Wait["Wait"]
  SetStop["Set Stop 1% and TP 2%"]

  Start --> Check50EMA
  Check50EMA -->|"Price > EMA50"| CheckRSI
  Check50EMA -->|"Price <= EMA50"| NoSetup
  CheckRSI -->|"RSI < 30"| EnterLong
  CheckRSI -->|"RSI >= 30"| Wait
  EnterLong --> SetStop
`,
        category: 'Beginner',
    },
    {
        name: 'Risk Management',
        description: 'Enforces risk rules like percent risk and position sizing.',
        code: `flowchart TD
  Start["Start Position Sizing"] --> B{"Account Risk %?"}
  B -->|"Yes: 1%"| C["Calc Lot Size"]
  B -->|"No"| D["Adjust Risk"]
  C --> E["Apply Max Leverage Check"]
  E -->|"Within Limit"| F["Place Order"]
  E -->|"Exceeds"| G["Reduce Size"]
`,
        category: 'Beginner',
    },
    {
        name: 'Post-Trade Review',
        description: 'Standardizes after-trade review to improve learning.',
        code: `flowchart LR
  TradeClosed["Trade Closed"] --> RecordFees["Record R:R, Size, Fees"]
  RecordFees --> AssessValidity["Assess Setup Validity"]
  AssessValidity -->|"Valid"| TagKeep["Tag: Keep"]
  AssessValidity -->|"Not Valid"| TagImprove["Tag: Improve"]
  TagImprove --> ActionItem["Action Item (Rule / Note)"]
`,
        category: 'Beginner',
    },
    {
        name: 'Multi-Timeframe Analysis',
        description: 'Show how to align signals from multiple timeframes before entering a trade.',
        code: `flowchart LR
    A[Weekly Trend Direction] --> B[Daily Support & Resistance]
    B --> C[4H Chart Confirmation]
    C --> D[1H Entry Signal]
    D --> E{All Timeframes Aligned?}
    E -->|Yes| F[Enter Trade]
    E -->|No| G[Wait for Confluence]
    F --> H[Log Setup in JournalFX]
`,
        category: 'Advanced',
    },
    {
        name: 'Trade Exit Logic',
        description: 'Help traders visualize structured exit management.',
        code: `flowchart TD
    A[Trade Active] --> B{Price Near Target?}
    B -->|Yes| C[Secure Partial Profits]
    B -->|No| D[Continue Monitoring]
    C --> E{Trend Still Strong?}
    E -->|Yes| F[Hold Remaining Position]
    E -->|No| G[Exit Entire Trade]
    D --> H{Stop Loss Moved to Breakeven?}
    H -->|Yes| I[Low-Risk Position]
    H -->|No| J[Adjust Stop or Exit]
`,
        category: 'Advanced',
    },
    {
        name: 'Trade Management Decision Tree',
        description: 'Provide a structured decision tree for managing active trades based on real-time factors.',
        code: `flowchart TD
    A[Open Trade] --> B{News Event Approaching?}
    B -->|Yes| C[Reduce Position Size]
    B -->|No| D[Continue Monitoring]
    D --> E{Price Action Favors Position?}
    E -->|Yes| F[Trail Stop Loss]
    E -->|No| G[Exit Trade Early]
    F --> H{Partial Profit Taken?}
    H -->|Yes| I[Secure Remainder]
    H -->|No| J[Hold Until Target]
`,
        category: 'Advanced',
    },
    {
        name: 'AI-Assisted Strategy Validation',
        description: 'Visualize how JournalFX’s AI could assist in reviewing or validating trade strategies.',
        code: `flowchart TD
    A[User Inputs Strategy Rules] --> B[AI Backtest Engine]
    B --> C[Historical Data Analysis]
    C --> D{Performance Above Benchmark?}
    D -->|Yes| E[Mark Strategy as Viable]
    D -->|No| F[Suggest Improvements]
    F --> G[User Reviews AI Suggestions]
    G --> H[Refine and Re-Test Strategy]
    E --> I[Deploy to Live or Demo Account]
`,
        category: 'AI-Assisted',
    },
    {
        name: 'AI-Powered Trade Review',
        description: 'Integrate AI feedback for improving past trades logged in JournalFX.',
        code: `flowchart LR
    A[Trade Closed and Logged] --> B[AI Analyzes Trade Context]
    B --> C[Evaluate Entry/Exit Accuracy]
    C --> D{Rule Violation Detected?}
    D -->|Yes| E[Highlight Mistake]
    D -->|No| F[Mark as Optimal Execution]
    E --> G[AI Suggests Adjusted Rules]
    G --> H[User Updates Trading Plan]
    F --> I[Add to Best Practice Library]
`,
        category: 'AI-Assisted',
    },
    {
        name: 'Frequent Decision Paths',
        description: 'Shows most frequent decision paths from past trades.',
        code: `flowchart LR
    Start --> SignalA["Signal A"]
    SignalA -->|Followed| Entered
    SignalA -->|Ignored| NoTrade["No Trade"]
    Entered --> Outcome["Outcome: Win/Loss"]
    classDef frequentNode fill:#f0f8ff,stroke:#7a6cff
    class SignalA,Entered frequentNode
`,
        category: 'Advanced',
    },
    {
        name: 'Strategy Rollout Plan',
        description: 'Helps plan and communicate a strategy rollout.',
        code: `gantt
  title 21-day Strategy Rollout
  dateFormat  YYYY-MM-DD
  section Backtest
    Historical_Backtest :a1, 2025-10-01, 5d
    Parameter_Tuning    :a2, after a1, 3d
  section Live_Trial
    Paper_Trading       :b1, 2025-10-09, 8d
    Live_Onboarding     :b2, after b1, 5d
`,
        category: 'Advanced',
    },
    {
        name: 'Execution Sequence',
        description: 'Clarifies how orders are processed for auditing.',
        code: `sequenceDiagram
  participant Trader
  participant JournalFX
  participant Broker
  Trader->>JournalFX: Create order (size, price)
  JournalFX->>Broker: Send order
  Broker-->>JournalFX: Ack / Fill
  JournalFX-->>Trader: Record fill, update P/L
`,
        category: 'Advanced',
    },
    {
        name: 'Journal Structure',
        description: 'Visualise the organisation of the journal for new users.',
        code: `flowchart LR
  A["Dashboard"] -->|"Open Trades"| B["Trades Log"]
  A -->|"Open Notes"| C["Notes & Screenshots"]
  A -->|"Open Strategies"| D["Strategy Library"]
  B -->|"Select Trade"| E["Detailed Entry"]
  C -->|"Create Note"| F["Tag & Link to Trade"]
  D -->|"Load Template"| G["Template Editor"]
  G -->|"Save"| H["Templates"]
  H -->|"Export"| I["Export (PNG / PDF / CSV)"]
`,
        category: 'Beginner',
    },
    {
        name: 'Trading System Flow',
        description: 'Represent the flow from market data to execution and post-trade review.',
        code: `flowchart LR
  A["Market Data Feed"] --> B["Signal Generation"]
  B -->|"Filter: Timeframe & Volatility"| C["Signal Filter"]
  C -->|"Passes Filters"| D["Risk Manager"]
  D -->|"Calculate Position Size"| E["Order Execution"]
  E -->|"Order Filled"| F["Position Monitoring"]
  F -->|"Exit Conditions Met"| G["Close Trade"]
  G -->|"Log Trade & Screenshot"| H["Post-Trade Review"]
  H -->|"Update Rules / Notes"| I["Strategy Library"]
`,
        category: 'Advanced',
    },
    {
        name: 'Performance Review Dashboard',
        description: 'Show how different performance metrics feed into review actions and decisions.',
        code: `flowchart LR
  A["Aggregate Metrics"] --> B["P&L Curve"]
  A --> C["Win Rate"]
  A --> D["Average R:R"]
  A --> E["Max Drawdown"]
  B --> F["Time Series Analysis"]
  C --> G["Strategy Comparison"]
  D --> G
  E --> H["Risk Adjustment Recommendations"]
  G --> I["Action Items"]
  H --> I
  I --> J["Assign Task / Update Strategy"]
`,
        category: 'Advanced',
    },
    {
        name: 'Strategy Backtest & Rollout',
        description: 'Plan backtesting, parameter tuning, paper trading and live rollout.',
        code: `gantt
  title Strategy Backtest & Rollout Plan
  dateFormat  YYYY-MM-DD
  section Backtesting
    Historical_Backtest      :bt1, 2025-09-01, 10d
    Parameter_Tuning         :bt2, after bt1, 5d
    Robustness_Checks        :bt3, after bt2, 4d
  section Paper_Demo
    Paper_Trading            :pt1, 2025-09-20, 10d
    Review_Adjustments     :pt2, after pt1, 4d
  section Live_Deployment
    Live_Onboarding          :ld1, 2025-10-05, 5d
    Monitoring_Scaling     :ld2, after ld1, 14d
`,
        category: 'Advanced',
    },
    {
        name: 'Monthly Performance State',
        description: 'Model the monthly review process and actions triggered by findings.',
        code: `stateDiagram-v2
  [*] --> Review_Pending
  Review_Pending --> Under_Analysis : Start Review
  Under_Analysis --> Identify_Issues : Analyze Metrics
  Identify_Issues --> Create_Action_Items : Document Fixes
  Create_Action_Items --> Implement_Changes : Assign & Implement
  Implement_Changes --> Monitor_Impact : Observe Results
  Monitor_Impact --> Review_Pending : End Cycle
`,
        category: 'Advanced',
    }
];
