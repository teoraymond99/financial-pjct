"use strict";
const electron = require("electron");
console.log("Preload Script: Initializing...");
try {
  electron.contextBridge.exposeInMainWorld("electronAPI", {
    platform: process.platform,
    // Auth
    register: (data) => electron.ipcRenderer.invoke("auth:register", data),
    login: (data) => electron.ipcRenderer.invoke("auth:login", data),
    // Database
    getTransactions: (userId) => electron.ipcRenderer.invoke("db:get-transactions", userId),
    addTransaction: (data) => electron.ipcRenderer.invoke("db:add-transaction", data),
    getStats: (userId) => electron.ipcRenderer.invoke("db:get-stats", userId),
    addAccount: (data) => electron.ipcRenderer.invoke("db:add-account", data),
    // Loans
    getLoans: (userId) => electron.ipcRenderer.invoke("db:get-loans", userId),
    addLoan: (data) => electron.ipcRenderer.invoke("db:add-loan", data),
    // Internet Bundles
    getBundles: (userId) => electron.ipcRenderer.invoke("db:get-bundles", userId),
    addBundle: (data) => electron.ipcRenderer.invoke("db:add-bundle", data),
    // Alerts
    getAlerts: (userId) => electron.ipcRenderer.invoke("db:get-alerts", userId),
    markAlertRead: (alertId) => electron.ipcRenderer.invoke("db:mark-alert-read", alertId),
    // Income Streams
    getIncomeStreams: (userId) => electron.ipcRenderer.invoke("db:get-income-streams", userId),
    addIncomeStream: (data) => electron.ipcRenderer.invoke("db:add-income-stream", data),
    // Seeding
    seedSurvival: (data) => electron.ipcRenderer.invoke("db:seed-survival", data),
    // Smart Budget
    updateSurvivalCosts: (data) => electron.ipcRenderer.invoke("db:update-survival-costs", data),
    addGoal: (data) => electron.ipcRenderer.invoke("db:add-goal", data),
    deleteGoal: (data) => electron.ipcRenderer.invoke("db:delete-goal", data)
  });
  console.log("Preload Script: electronAPI bridge exposed successfully");
} catch (error) {
  console.error("Preload Script: Error exposing context bridge:", error);
}
