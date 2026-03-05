/// <reference types="vite/client" />

interface Window {
  electronAPI: {
    platform: string
    // Auth
    register: (data: any) => Promise<any>
    login: (data: any) => Promise<any>
    // Database
    getTransactions: (userId: string) => Promise<any[]>
    addTransaction: (data: any) => Promise<any>
    getStats: (userId: string) => Promise<any>
    addAccount: (data: { userId: string, name: string }) => Promise<any>
    // Loans
    getLoans: (userId: string) => Promise<any[]>
    addLoan: (data: any) => Promise<any>
    // Internet Bundles
    getBundles: (userId: string) => Promise<any[]>
    addBundle: (data: any) => Promise<any>
    // Alerts
    getAlerts: (userId: string) => Promise<any[]>
    markAlertRead: (alertId: string) => Promise<any>
    // Income Streams
    getIncomeStreams: (userId: string) => Promise<any[]>
    addIncomeStream: (data: any) => Promise<any>
    // Seeding
    seedSurvival: (data: { userId: string, role: string }) => Promise<{ success: boolean, error?: string }>
    // Smart Budget
    updateSurvivalCosts: (data: any) => Promise<any>
    addGoal: (data: any) => Promise<{ success: boolean, error?: string }>
    deleteGoal: (data: { goalId: string }) => Promise<any>
  }
}
