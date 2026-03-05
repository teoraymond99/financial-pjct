export interface SurvivalStats {
    balanceRunwayDays: number; // Days until cash runs out
    universalRunwayDays: number; // Days until cash + probable income runs out
    bundleRunwayDays: number; // Days until internet runs out
    dailySpendAvg: number;
    dailyDataAvgMb: number;
    totalMobileMoneyFees: number;
}

export interface Transaction {
    amount: number;
    fee: number;
    date: Date;
    isMobileMoney?: boolean;
}

export interface Bundle {
    mbRemaining: number;
    expiryDate: Date;
    purchaseDate: Date;
}

export interface IncomeStream {
    amount: number;
    frequency: 'irregular' | 'weekly' | 'monthly';
    lastReceivedAt?: Date;
}

/**
 * Calculates weighted average daily spend.
 * Recent days (last 3-7 days) have significantly higher impact than older days.
 */
export function calculateDailySpendAvg(transactions: Transaction[], windowDays: number = 14): number {
    if (transactions.length === 0) return 0;

    const now = new Date();
    const startTime = now.getTime() - windowDays * 24 * 60 * 60 * 1000;
    const recentTx = transactions.filter(t => t.date.getTime() >= startTime);

    if (recentTx.length === 0) return 0;

    let totalWeightedSpend = 0;
    let totalWeight = 0;

    recentTx.forEach(tx => {
        const daysAgo = (now.getTime() - tx.date.getTime()) / (24 * 60 * 60 * 1000);
        // Weight formula: higher weight for more recent transactions
        // e.g., 1 / (daysAgo + 1)
        const weight = 1 / (Math.max(0.1, daysAgo) + 1);
        const amountWithFee = tx.amount + (tx.fee || 0);

        totalWeightedSpend += amountWithFee * weight;
        totalWeight += weight;
    });

    // Weighted average per day
    return (totalWeightedSpend / (totalWeight || 1)) * (recentTx.length / windowDays);
}

/**
 * Calculates current "Survival Runway" in days.
 */
export function calculateBalanceRunway(currentBalance: number, dailySpendAvg: number): number {
    if (dailySpendAvg <= 0) return Infinity;
    return Math.max(0, currentBalance / dailySpendAvg);
}

/**
 * Calculates Universal Runway factoring in probable future income.
 */
export function calculateUniversalRunway(
    balance: number,
    weightedSpend: number,
    incomeStreams: IncomeStream[]
): number {
    if (weightedSpend <= 0) return Infinity;

    let probableInflow = 0;
    const now = new Date();

    incomeStreams.forEach(stream => {
        if (!stream.lastReceivedAt) {
            probableInflow += stream.amount * 0.2; // Low confidence
            return;
        }

        const msSinceLast = now.getTime() - stream.lastReceivedAt.getTime();
        const daysSinceLast = msSinceLast / (24 * 60 * 60 * 1000);

        if (stream.frequency === 'irregular') {
            // Hyperbolic decay on confidence: newer is better
            const confidence = 1 / ((daysSinceLast / 30) + 1);
            probableInflow += stream.amount * confidence;
        } else if (stream.frequency === 'monthly' && daysSinceLast < 35) {
            probableInflow += stream.amount;
        } else if (stream.frequency === 'weekly' && daysSinceLast < 10) {
            probableInflow += stream.amount;
        }
    });

    return (balance + probableInflow) / weightedSpend;
}


export interface EnhancedBundle extends Bundle {
    initialMb: number;
}

export function calculateBundleRunway(bundle: EnhancedBundle): number {
    const now = new Date();
    const dataUsed = bundle.initialMb - bundle.mbRemaining;
    const msElapsed = now.getTime() - bundle.purchaseDate.getTime();
    const daysElapsed = Math.max(0.1, msElapsed / (24 * 60 * 60 * 1000));

    const dailyUsage = dataUsed / daysElapsed;
    if (dailyUsage <= 0) {
        // If no usage yet, predict based on expiry date
        const msToExpiry = bundle.expiryDate.getTime() - now.getTime();
        return Math.max(0, msToExpiry / (24 * 60 * 60 * 1000));
    }

    const daysLeftData = bundle.mbRemaining / dailyUsage;
    const msToExpiry = bundle.expiryDate.getTime() - now.getTime();
    const daysLeftExpiry = Math.max(0, msToExpiry / (24 * 60 * 60 * 1000));

    // Real runway is the minimum of data depletion or expiry
    return Math.min(daysLeftData, daysLeftExpiry);
}

/**
 * Suggests actions based on stats and user role.
 */
export function getSurvivalAdvice(
    stats: SurvivalStats,
    role: string = 'student'
): { message: string, advice: string, severity: 'info' | 'warning' | 'critical' }[] {
    const alerts: any[] = [];
    const runway = stats.balanceRunwayDays;

    if (runway < 3) {
        let advice = "Switch to extreme survival mode.";
        if (role === 'vendor') advice = "Aggressively cut business overhead. Defer all stock orders.";
        else if (role === 'freelancer') advice = "Gig drought alert! No discretionary spending. Check for outstanding invoices.";
        else if (role === 'household') advice = "Food security protocol engaged. Switch to bulk staples only.";
        else advice = "Switch to survival diet (Ugali/Mchicha), avoid all non-essential transport.";

        alerts.push({
            type: 'survival',
            severity: 'critical',
            message: `Survival risk! Only ${runway.toFixed(1)} days remains.`,
            advice
        });
    } else if (runway < 7) {
        let advice = "Cut luxury spending immediately.";
        if (role === 'vendor') advice = "Watch your margins. Bulk withdraw M-Pesa to save fees.";
        else if (role === 'student') advice = "Avoid cafeteria snacks. Stick to your budget.";

        alerts.push({
            type: 'survival',
            severity: 'warning',
            message: `Tight budget: ${runway.toFixed(1)} days remaining.`,
            advice
        });
    }

    // Fee Leakage Alert
    const monthSpend = stats.dailySpendAvg * 30;
    const feeRatio = stats.totalMobileMoneyFees / Math.max(1, monthSpend);
    if (feeRatio > 0.05) { // If fees > 5% of monthly spend
        alerts.push({
            type: 'fee',
            severity: 'warning',
            message: "M-Pesa Tax Alert!",
            advice: "Your mobile money fees are bleeding your balance. Plan bulk withdrawals instead of many small sends."
        });
    }

    if (stats.bundleRunwayDays < 1) {
        alerts.push({
            type: 'bundle',
            severity: 'critical',
            message: "Data Blackout Imminent!",
            advice: role === 'freelancer' ? "Business critical: Enable battery saver and cut social media. Prioritize client delivery." : "Turn off background data and avoid video content."
        });
    }

    return alerts;
}

export interface SurvivalGoal {
    id: string;
    name: string;
    targetValue: number;
    currentValue: number;
    unit: string;
    status: 'on_track' | 'at_risk' | 'failed';
    actionRequired: string;
}

export interface ReportData {
    burnRateTrend: { date: string, burn: number }[];
    feeLeakage: { date: string, turnover: number, fees: number, pct: number }[];
    dataSurvival: { date: string, remaining: number, dailyAvg: number }[];
}

/**
 * Auto-generates survival-based goals based on role and current state.
 */
export function generateSurvivalGoals(
    stats: SurvivalStats,
    role: string = 'student',
    incomeStreams: IncomeStream[]
): SurvivalGoal[] {
    const goals: SurvivalGoal[] = [];

    // Factoring in income streams for "Future Confidence"
    const totalProbableIncome = incomeStreams.reduce((sum, s) => sum + s.amount, 0);
    const incomeBufferDays = totalProbableIncome / Math.max(1, stats.dailySpendAvg);

    // 1. Emergency Buffer Goal (Universal)
    const bufferTargetDays = role === 'vendor' ? 30 : role === 'freelancer' ? 14 : 7;
    const totalPotentialRunway = stats.balanceRunwayDays + incomeBufferDays;

    const bufferStatus = stats.balanceRunwayDays >= bufferTargetDays ? 'on_track' : totalPotentialRunway > bufferTargetDays ? 'at_risk' : 'failed';
    goals.push({
        id: 'emergency-buffer',
        name: 'Emergency Buffer',
        targetValue: bufferTargetDays,
        currentValue: stats.balanceRunwayDays === Infinity ? bufferTargetDays : stats.balanceRunwayDays,
        unit: 'Days',
        status: bufferStatus,
        actionRequired: bufferStatus === 'on_track' ? "Maintain current savings." : "Cut all luxury spending immediately."
    });

    // 2. Bundle Survival Goal (Universal)
    const bundleStatus = stats.bundleRunwayDays >= 3 ? 'on_track' : stats.bundleRunwayDays > 1 ? 'at_risk' : 'failed';
    goals.push({
        id: 'bundle-survival',
        name: 'Data Bundle Survival',
        targetValue: 3, // Target 3 days safety
        currentValue: stats.bundleRunwayDays,
        unit: 'Days',
        status: bundleStatus,
        actionRequired: bundleStatus === 'on_track' ? "Standard usage permitted." : "Switch to low-data mode (WhatsApp only)."
    });

    // 3. Fee Reduction Goal (Universal)
    const monthSpend = stats.dailySpendAvg * 30;
    const feePct = (stats.totalMobileMoneyFees / Math.max(1, monthSpend)) * 100;
    const feeStatus = feePct < 2 ? 'on_track' : feePct < 5 ? 'at_risk' : 'failed';
    goals.push({
        id: 'fee-reduction',
        name: 'Fee Leakage Limit',
        targetValue: 2,
        currentValue: feePct,
        unit: '%',
        status: feeStatus,
        actionRequired: feeStatus === 'on_track' ? "Optimal withdrawal pattern." : "Stop small sends; use bulk withdrawals."
    });

    return goals;
}

/**
 * Deterministic Mentor Verdict based on metrics.
 */
export function getMentorVerdict(
    stats: SurvivalStats,
    role: string = 'student'
): { riskLevel: 'GREEN' | 'AMBER' | 'RED', verdict: string } {
    const runway = stats.balanceRunwayDays;
    const monthSpend = stats.dailySpendAvg * 30;
    const feePct = (stats.totalMobileMoneyFees / Math.max(1, monthSpend)) * 100;

    let riskLevel: 'GREEN' | 'AMBER' | 'RED' = 'GREEN';
    if (runway < 3 || stats.bundleRunwayDays < 1) riskLevel = 'RED';
    else if (runway < 7 || feePct > 5) riskLevel = 'AMBER';

    let verdict = "";
    if (riskLevel === 'RED') {
        if (runway < 3) verdict = `You will hit zero cash in ${runway.toFixed(1)} days. ${role === 'vendor' ? 'Inventory replacement is impossible.' : 'Food security is compromised.'}`;
        else verdict = "Your bundle will expire before payday. Switch to WhatsApp-only pack now.";
    } else if (riskLevel === 'AMBER') {
        if (feePct > 5) verdict = `M-Pesa fees consumed ${feePct.toFixed(1)}% of your turnover. This is unsustainable bleeding.`;
        else verdict = `Warning: Runway narrowing to ${runway.toFixed(1)} days. Limit transport spending.`;
    } else {
        verdict = `Your position is stable with ${runway.toFixed(1)} days of runway. Focus on high-confidence income streams.`;
    }

    return { riskLevel, verdict };
}

/**
 * Computes report metrics from transactions.
 */
export function generateSurvivalReport(
    transactions: Transaction[],
    stats: SurvivalStats
): ReportData {
    const burnRateTrend: { date: string, burn: number }[] = [];
    const feeLeakage: { date: string, turnover: number, fees: number, pct: number }[] = [];
    const now = new Date();

    // Burn Rate Trend (last 14 days)
    for (let i = 13; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const dayEnd = new Date(d);
        dayEnd.setHours(23, 59, 59, 999);

        const dayTx = transactions.filter(t => t.date.getTime() >= d.getTime() && t.date.getTime() <= dayEnd.getTime());
        const dayBurn = dayTx.reduce((sum, t) => sum + t.amount + (t.fee || 0), 0);
        const dayFees = dayTx.reduce((sum, t) => sum + (t.fee || 0), 0);
        const dayTurnover = dayTx.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0);

        burnRateTrend.push({ date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), burn: dayBurn });

        if (dayTurnover > 0 || dayFees > 0) {
            feeLeakage.push({
                date: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
                turnover: dayTurnover,
                fees: dayFees,
                pct: (dayFees / Math.max(1, dayTurnover)) * 100
            });
        }
    }

    return {
        burnRateTrend,
        feeLeakage,
        dataSurvival: [
            { date: now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), remaining: stats.bundleRunwayDays, dailyAvg: stats.dailyDataAvgMb }
        ]
    };
}
export interface SurvivalCost {
    foodDaily: number;
    dataDaily: number;
    transportDaily: number;
    housingDaily: number;
    otherDaily: number;
}

export interface ManualGoal {
    id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    targetDate?: Date;
    priority: string; // Changed from number to string
}

export interface SmartBudgetResult {
    dailySurvivalFloor: number;
    dailyAvailable: number;
    dailySpendingLimit: number;
    dailyGoalSaving: number;
    status: 'stable' | 'limited' | 'survival_only';
    message: string;
    safeSavingCapacity: number;
}

/**
 * Real-time Tanzanian Price Intelligence Benchmarks (TZS)
 * Daily averages for survival baseline.
 */
export const TANZANIAN_PRICE_INTEL = {
    FOOD: 3000,
    TRANSPORT: 2000,
    DATA: 1000,
    UTILITIES: 500,
    MIN_DAILY_FLOOR: 6500
};

/**
 * Calculates the non-negotiable daily survival cost.
 * Uses Tanzanian Price Intelligence as a baseline if manual costs are omitted.
 */
export function calculateSurvivalFloor(costs: SurvivalCost): number {
    const food = Math.max(costs.foodDaily || 0, TANZANIAN_PRICE_INTEL.FOOD);
    const data = Math.max(costs.dataDaily || 0, TANZANIAN_PRICE_INTEL.DATA);
    const transport = Math.max(costs.transportDaily || 0, TANZANIAN_PRICE_INTEL.TRANSPORT);
    const housing = costs.housingDaily || 0;
    const other = costs.otherDaily || 0;

    return food + data + transport + housing + other;
}

/**
 * Main logic for the Ruthless Budget Engine.
 * Formula:
 * daily_survival_cost = weighted_daily_spend (or manual threshold if higher)
 * safe_daily_saving = (balance / runway_days) - daily_survival_cost
 */
export function calculateSmartBudget(
    currentBalance: number,
    expectedInflow: number,
    daysToNextIncome: number,
    survivalCosts: SurvivalCost,
    goals: ManualGoal[],
    weightedSpend: number // Added argument
): SmartBudgetResult {
    const survivalFloorManual = calculateSurvivalFloor(survivalCosts);
    const dailySurvivalCost = Math.max(survivalFloorManual, weightedSpend, TANZANIAN_PRICE_INTEL.MIN_DAILY_FLOOR);
    const days = Math.max(1, daysToNextIncome);

    // safe_daily_saving = (balance + expectedInflow) / days - daily_survival_cost
    const safeSavingCapacity = Math.max(0, ((currentBalance + expectedInflow) / days) - dailySurvivalCost);

    if (((currentBalance + expectedInflow) / days) < dailySurvivalCost) {
        return {
            dailySurvivalFloor: dailySurvivalCost,
            dailyAvailable: (currentBalance + expectedInflow) / days,
            dailySpendingLimit: (currentBalance + expectedInflow) / days,
            dailyGoalSaving: 0,
            status: 'survival_only',
            message: "NO CAPACITY FOR GOALS — SURVIVAL ONLY MODE ACTIVE",
            safeSavingCapacity: 0
        };
    }

    let totalDailyGoalSaving = 0;
    // Sort goals by priority: high > medium > low
    const priorityMap: Record<string, number> = { high: 3, medium: 2, low: 1 };
    const sortedGoals = [...goals].sort((a, b) => priorityMap[b.priority] - priorityMap[a.priority]);

    sortedGoals.forEach(goal => {
        if (!goal.targetDate) return;
        const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
        const msLeft = goal.targetDate.getTime() - new Date().getTime();
        const daysLeft = Math.max(1, msLeft / (24 * 60 * 60 * 1000));
        totalDailyGoalSaving += remaining / daysLeft;
    });

    if (totalDailyGoalSaving > safeSavingCapacity) {
        return {
            dailySurvivalFloor: dailySurvivalCost,
            dailyAvailable: (currentBalance + expectedInflow) / days,
            dailySpendingLimit: dailySurvivalCost, // Forced survival
            dailyGoalSaving: safeSavingCapacity,
            status: 'limited',
            message: `LIMITED MODE: Save up to TSh ${safeSavingCapacity.toLocaleString()}/day`,
            safeSavingCapacity
        };
    }

    return {
        dailySurvivalFloor: dailySurvivalCost,
        dailyAvailable: (currentBalance + expectedInflow) / days,
        dailySpendingLimit: ((currentBalance + expectedInflow) / days) - totalDailyGoalSaving,
        dailyGoalSaving: totalDailyGoalSaving,
        status: 'stable',
        message: `STABLE MODE: Goal saving active. Safe capacity: TSh ${safeSavingCapacity.toLocaleString()}/day.`,
        safeSavingCapacity
    };
}

/**
 * Pre-validation for new goals.
 */
export function checkGoalFeasibility(
    targetAmount: number,
    days: number,
    currentSafeCapacity: number
): { feasible: boolean, reason?: string } {
    const requiredDaily = targetAmount / Math.max(1, days);
    if (requiredDaily > currentSafeCapacity) {
        return {
            feasible: false,
            reason: `GOAL REJECTED: This target will cause financial collapse before next inflow. Maximum safe saving is TSh ${currentSafeCapacity.toLocaleString()}/day.`
        };
    }
    return { feasible: true };
}
