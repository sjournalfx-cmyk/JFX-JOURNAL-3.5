
import { Trade } from './types';

export const timeframes: Record<string, number> = {
    ALL: Infinity,
    '1D': 86400000,
    '7D': 604800000,
    '1M': 2592000000,
    '3M': 7776000000,
    '1Y': 31536000000,
};
