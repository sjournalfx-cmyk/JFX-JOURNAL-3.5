
import { AI_CREDIT_LIMITS } from './config';
import { UserProfile } from '@/lib/types';
import { differenceInHours } from 'date-fns';
import { doc, runTransaction, Firestore, Timestamp } from 'firebase/firestore';

export async function checkAndDecrementCredit(db: Firestore, userId: string): Promise<boolean> {
    const userProfileRef = doc(db, 'users', userId);

    try {
        return await runTransaction(db, async (transaction) => {
            const userProfileDoc = await transaction.get(userProfileRef);
            if (!userProfileDoc.exists()) {
                console.error("User profile not found for credit check.");
                return false;
            }

            const profile = userProfileDoc.data() as UserProfile;
            const plan = profile.plan || 'free';

            if (plan === 'premium') {
                return true; // Premium users have unlimited credits
            }

            const dailyCreditLimit = AI_CREDIT_LIMITS[plan] || AI_CREDIT_LIMITS['free'];
            
            let { aiCredits, aiCreditsLastRefill } = profile;
            
            if (aiCredits === undefined || aiCredits === null) {
                aiCredits = dailyCreditLimit;
            }
            
            const now = new Date();
            let lastRefillDate: Date | null = null;

            if (aiCreditsLastRefill) {
                if (aiCreditsLastRefill instanceof Timestamp) {
                    lastRefillDate = aiCreditsLastRefill.toDate();
                } else if (typeof aiCreditsLastRefill === 'string') {
                    lastRefillDate = new Date(aiCreditsLastRefill);
                } else if (typeof (aiCreditsLastRefill as any).toDate === 'function') {
                    lastRefillDate = (aiCreditsLastRefill as any).toDate();
                }
            }
            
            // Refill credits if it's been more than 24 hours
            if (!lastRefillDate || differenceInHours(now, lastRefillDate) >= 24) {
                aiCredits = dailyCreditLimit;
                transaction.update(userProfileRef, {
                    aiCredits: aiCredits,
                    aiCreditsLastRefill: now
                });
            }

            if (aiCredits > 0) {
                transaction.update(userProfileRef, {
                    aiCredits: aiCredits - 1
                });
                return true;
            } else {
                return false;
            }
        });
    } catch (error) {
        console.error("AI credit check transaction failed: ", error);
        return false;
    }
}
