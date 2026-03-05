import { contextBridge, ipcRenderer } from 'electron'

console.log('Preload Script: Initializing...');

try {
  contextBridge.exposeInMainWorld('electronAPI', {
    platform: process.platform,
    // Auth
    register: (data: any) => ipcRenderer.invoke('auth:register', data),
    login: (data: any) => ipcRenderer.invoke('auth:login', data),
    // Database
    getTransactions: (userId: string) => ipcRenderer.invoke('db:get-transactions', userId),
    addTransaction: (data: any) => ipcRenderer.invoke('db:add-transaction', data),
    getStats: (userId: string) => ipcRenderer.invoke('db:get-stats', userId),
    addAccount: (data: { userId: string, name: string }) => ipcRenderer.invoke('db:add-account', data),
    // Loans
    getLoans: (userId: string) => ipcRenderer.invoke('db:get-loans', userId),
    addLoan: (data: any) => ipcRenderer.invoke('db:add-loan', data),
    // Internet Bundles
    getBundles: (userId: string) => ipcRenderer.invoke('db:get-bundles', userId),
    addBundle: (data: any) => ipcRenderer.invoke('db:add-bundle', data),
    // Alerts
    getAlerts: (userId: string) => ipcRenderer.invoke('db:get-alerts', userId),
    markAlertRead: (alertId: string) => ipcRenderer.invoke('db:mark-alert-read', alertId),
    // Income Streams
    getIncomeStreams: (userId: string) => ipcRenderer.invoke('db:get-income-streams', userId),
    addIncomeStream: (data: any) => ipcRenderer.invoke('db:add-income-stream', data),
    // Seeding
    seedSurvival: (data: { userId: string, role: string }) => ipcRenderer.invoke('db:seed-survival', data),
    // Smart Budget
    updateSurvivalCosts: (data: any) => ipcRenderer.invoke('db:update-survival-costs', data),
    addGoal: (data: any) => ipcRenderer.invoke('db:add-goal', data),
    deleteGoal: (data: any) => ipcRenderer.invoke('db:delete-goal', data),
  })
  console.log('Preload Script: electronAPI bridge exposed successfully');
} catch (error) {
  console.error('Preload Script: Error exposing context bridge:', error);
}
