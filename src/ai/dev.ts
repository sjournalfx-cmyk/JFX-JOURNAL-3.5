
'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-trade-details.ts';
import '@/ai/flows/summarize-journal-entries.ts';
import '@/ai/flows/generate-mermaid-diagram.ts';
import '@/ai/flows/fix-mermaid-diagram.ts';
import '@/ai/flows/import-trades-from-image.ts';
