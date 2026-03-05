-- Personal Finance Pro — MySQL/MariaDB schema for XAMPP
-- Run in phpMyAdmin (SQL tab) or: mysql -u root -p < mysql_schema.sql

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Create database (skip if you already have one)
CREATE DATABASE IF NOT EXISTS `personal_finance_pro` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `personal_finance_pro`;

-- ----------------------------
-- 2.1 profiles
-- ----------------------------
DROP TABLE IF EXISTS `profiles`;
CREATE TABLE `profiles` (
  `id` CHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `role` VARCHAR(32) NOT NULL COMMENT 'personal|business|family',
  `currency` VARCHAR(8) NOT NULL DEFAULT 'USD',
  `timezone` VARCHAR(64) NOT NULL DEFAULT 'UTC',
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  `settings` JSON DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.2 accounts
-- ----------------------------
DROP TABLE IF EXISTS `accounts`;
CREATE TABLE `accounts` (
  `id` CHAR(36) NOT NULL,
  `profile_id` CHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `type` VARCHAR(32) NOT NULL COMMENT 'checking|savings|credit|investment|cash|other',
  `currency` VARCHAR(8) NOT NULL,
  `initial_balance` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `current_balance` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `is_default` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  `metadata` JSON DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_accounts_profile_id` (`profile_id`),
  KEY `idx_accounts_profile_type` (`profile_id`, `type`),
  CONSTRAINT `fk_accounts_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.3 categories
-- ----------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` CHAR(36) NOT NULL,
  `profile_id` CHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `type` VARCHAR(32) NOT NULL COMMENT 'income|expense|transfer',
  `parent_id` CHAR(36) DEFAULT NULL,
  `icon` VARCHAR(64) DEFAULT NULL,
  `color` VARCHAR(16) DEFAULT NULL,
  `is_system` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_categories_profile_id` (`profile_id`),
  KEY `idx_categories_profile_type` (`profile_id`, `type`),
  KEY `idx_categories_parent_id` (`parent_id`),
  CONSTRAINT `fk_categories_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.4 transactions
-- ----------------------------
DROP TABLE IF EXISTS `transactions`;
CREATE TABLE `transactions` (
  `id` CHAR(36) NOT NULL,
  `profile_id` CHAR(36) NOT NULL,
  `account_id` CHAR(36) NOT NULL,
  `counterparty_account_id` CHAR(36) DEFAULT NULL,
  `category_id` CHAR(36) NOT NULL,
  `amount` DECIMAL(15,2) NOT NULL,
  `currency` VARCHAR(8) NOT NULL,
  `date` BIGINT NOT NULL,
  `memo` TEXT DEFAULT NULL,
  `is_recurring` TINYINT(1) NOT NULL DEFAULT 0,
  `recurrence_rule` TEXT DEFAULT NULL,
  `source` VARCHAR(32) NOT NULL COMMENT 'manual|import|bank_sync',
  `external_id` VARCHAR(255) DEFAULT NULL,
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  `metadata` JSON DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_transactions_profile_id` (`profile_id`),
  KEY `idx_transactions_account_id` (`account_id`),
  KEY `idx_transactions_category_id` (`category_id`),
  KEY `idx_transactions_date` (`date`),
  KEY `idx_transactions_profile_date` (`profile_id`, `date`),
  KEY `idx_transactions_source_external` (`source`, `external_id`(191)),
  CONSTRAINT `fk_transactions_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_transactions_account` FOREIGN KEY (`account_id`) REFERENCES `accounts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_transactions_counterparty` FOREIGN KEY (`counterparty_account_id`) REFERENCES `accounts` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_transactions_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.5 budgets
-- ----------------------------
DROP TABLE IF EXISTS `budgets`;
CREATE TABLE `budgets` (
  `id` CHAR(36) NOT NULL,
  `profile_id` CHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `category_id` CHAR(36) DEFAULT NULL,
  `amount` DECIMAL(15,2) NOT NULL,
  `period` VARCHAR(16) NOT NULL COMMENT 'weekly|monthly|yearly',
  `rollover` TINYINT(1) NOT NULL DEFAULT 0,
  `alert_threshold_pct` DECIMAL(5,2) DEFAULT NULL,
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_budgets_profile_id` (`profile_id`),
  KEY `idx_budgets_category_id` (`category_id`),
  CONSTRAINT `fk_budgets_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_budgets_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.6 budget_periods
-- ----------------------------
DROP TABLE IF EXISTS `budget_periods`;
CREATE TABLE `budget_periods` (
  `id` CHAR(36) NOT NULL,
  `budget_id` CHAR(36) NOT NULL,
  `period_start` BIGINT NOT NULL,
  `period_end` BIGINT NOT NULL,
  `budgeted` DECIMAL(15,2) NOT NULL,
  `spent` DECIMAL(15,2) NOT NULL,
  `rolled_over` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_budget_period` (`budget_id`, `period_start`),
  KEY `idx_budget_periods_budget_id` (`budget_id`),
  KEY `idx_budget_periods_period_start` (`period_start`),
  CONSTRAINT `fk_budget_periods_budget` FOREIGN KEY (`budget_id`) REFERENCES `budgets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.7 life_goals
-- ----------------------------
DROP TABLE IF EXISTS `life_goals`;
CREATE TABLE `life_goals` (
  `id` CHAR(36) NOT NULL,
  `profile_id` CHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `type` VARCHAR(32) NOT NULL COMMENT 'education|business|house|car|marriage|travel|emergency|retirement|other',
  `target_amount` DECIMAL(15,2) NOT NULL,
  `currency` VARCHAR(8) NOT NULL,
  `target_date` BIGINT DEFAULT NULL,
  `priority` INT NOT NULL DEFAULT 1,
  `current_amount` DECIMAL(15,2) NOT NULL DEFAULT 0,
  `status` VARCHAR(32) NOT NULL DEFAULT 'active' COMMENT 'active|paused|completed|cancelled',
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  `metadata` JSON DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_life_goals_profile_id` (`profile_id`),
  KEY `idx_life_goals_profile_status` (`profile_id`, `status`),
  KEY `idx_life_goals_priority` (`priority`),
  KEY `idx_life_goals_target_date` (`target_date`),
  CONSTRAINT `fk_life_goals_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.8 goal_milestones
-- ----------------------------
DROP TABLE IF EXISTS `goal_milestones`;
CREATE TABLE `goal_milestones` (
  `id` CHAR(36) NOT NULL,
  `goal_id` CHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `target_amount` DECIMAL(15,2) NOT NULL,
  `target_date` BIGINT DEFAULT NULL,
  `completed_at` BIGINT DEFAULT NULL,
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_goal_milestones_goal_id` (`goal_id`),
  KEY `idx_goal_milestones_target_date` (`target_date`),
  CONSTRAINT `fk_goal_milestones_goal` FOREIGN KEY (`goal_id`) REFERENCES `life_goals` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.9 goal_funding_allocations
-- ----------------------------
DROP TABLE IF EXISTS `goal_funding_allocations`;
CREATE TABLE `goal_funding_allocations` (
  `id` CHAR(36) NOT NULL,
  `goal_id` CHAR(36) NOT NULL,
  `amount` DECIMAL(15,2) NOT NULL,
  `period` VARCHAR(16) NOT NULL COMMENT 'weekly|monthly|yearly',
  `account_id` CHAR(36) DEFAULT NULL,
  `start_date` BIGINT NOT NULL,
  `end_date` BIGINT DEFAULT NULL,
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_goal_funding_goal_id` (`goal_id`),
  KEY `idx_goal_funding_account_id` (`account_id`),
  CONSTRAINT `fk_goal_funding_goal` FOREIGN KEY (`goal_id`) REFERENCES `life_goals` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_goal_funding_account` FOREIGN KEY (`account_id`) REFERENCES `accounts` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.10 rules
-- ----------------------------
DROP TABLE IF EXISTS `rules`;
CREATE TABLE `rules` (
  `id` CHAR(36) NOT NULL,
  `profile_id` CHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `type` VARCHAR(32) NOT NULL COMMENT 'automation|alert',
  `trigger` JSON NOT NULL,
  `action` JSON NOT NULL,
  `is_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_rules_profile_id` (`profile_id`),
  KEY `idx_rules_profile_enabled` (`profile_id`, `is_enabled`),
  CONSTRAINT `fk_rules_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.11 notifications
-- ----------------------------
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` CHAR(36) NOT NULL,
  `profile_id` CHAR(36) NOT NULL,
  `type` VARCHAR(32) NOT NULL COMMENT 'overspend|goal_delay|bill_due|ai_tip|milestone|system',
  `title` VARCHAR(255) NOT NULL,
  `body` TEXT DEFAULT NULL,
  `action_url` VARCHAR(512) DEFAULT NULL,
  `read_at` BIGINT DEFAULT NULL,
  `created_at` BIGINT NOT NULL,
  `metadata` JSON DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_profile_id` (`profile_id`),
  KEY `idx_notifications_profile_read` (`profile_id`, `read_at`),
  KEY `idx_notifications_created_at` (`created_at`),
  CONSTRAINT `fk_notifications_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.12 ai_coach_conversations
-- ----------------------------
DROP TABLE IF EXISTS `ai_coach_conversations`;
CREATE TABLE `ai_coach_conversations` (
  `id` CHAR(36) NOT NULL,
  `profile_id` CHAR(36) NOT NULL,
  `title` VARCHAR(255) DEFAULT NULL,
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ai_conversations_profile_id` (`profile_id`),
  CONSTRAINT `fk_ai_conversations_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.12 ai_coach_messages
-- ----------------------------
DROP TABLE IF EXISTS `ai_coach_messages`;
CREATE TABLE `ai_coach_messages` (
  `id` CHAR(36) NOT NULL,
  `conversation_id` CHAR(36) NOT NULL,
  `role` VARCHAR(16) NOT NULL COMMENT 'user|assistant|system',
  `content` TEXT NOT NULL,
  `created_at` BIGINT NOT NULL,
  `metadata` JSON DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ai_messages_conversation_id` (`conversation_id`),
  KEY `idx_ai_messages_created_at` (`created_at`),
  CONSTRAINT `fk_ai_messages_conversation` FOREIGN KEY (`conversation_id`) REFERENCES `ai_coach_conversations` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.13 sync_metadata
-- ----------------------------
DROP TABLE IF EXISTS `sync_metadata`;
CREATE TABLE `sync_metadata` (
  `id` VARCHAR(64) NOT NULL,
  `entity_id` VARCHAR(64) DEFAULT NULL,
  `last_modified_local` BIGINT NOT NULL,
  `last_modified_remote` BIGINT DEFAULT NULL,
  `hash` VARCHAR(64) DEFAULT NULL,
  `updated_at` BIGINT NOT NULL,
  PRIMARY KEY (`id`, `entity_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.14 backups
-- ----------------------------
DROP TABLE IF EXISTS `backups`;
CREATE TABLE `backups` (
  `id` CHAR(36) NOT NULL,
  `profile_id` CHAR(36) NOT NULL,
  `path` TEXT NOT NULL,
  `size_bytes` BIGINT DEFAULT NULL,
  `created_at` BIGINT NOT NULL,
  `metadata` JSON DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_backups_profile_id` (`profile_id`),
  KEY `idx_backups_created_at` (`created_at`),
  CONSTRAINT `fk_backups_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.15 exports
-- ----------------------------
DROP TABLE IF EXISTS `exports`;
CREATE TABLE `exports` (
  `id` CHAR(36) NOT NULL,
  `profile_id` CHAR(36) NOT NULL,
  `type` VARCHAR(16) NOT NULL COMMENT 'pdf|excel',
  `report_type` VARCHAR(64) DEFAULT NULL,
  `path` TEXT NOT NULL,
  `params` JSON DEFAULT NULL,
  `created_at` BIGINT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_exports_profile_id` (`profile_id`),
  KEY `idx_exports_created_at` (`created_at`),
  CONSTRAINT `fk_exports_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------
-- 2.16 calendar_events
-- ----------------------------
DROP TABLE IF EXISTS `calendar_events`;
CREATE TABLE `calendar_events` (
  `id` CHAR(36) NOT NULL,
  `profile_id` CHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `type` VARCHAR(32) NOT NULL COMMENT 'bill|goal_milestone|custom',
  `due_date` BIGINT NOT NULL,
  `amount` DECIMAL(15,2) DEFAULT NULL,
  `entity_type` VARCHAR(64) DEFAULT NULL,
  `entity_id` CHAR(36) DEFAULT NULL,
  `recurrence_rule` TEXT DEFAULT NULL,
  `created_at` BIGINT NOT NULL,
  `updated_at` BIGINT NOT NULL,
  `metadata` JSON DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_calendar_events_profile_id` (`profile_id`),
  KEY `idx_calendar_events_due_date` (`due_date`),
  KEY `idx_calendar_events_profile_due` (`profile_id`, `due_date`),
  CONSTRAINT `fk_calendar_events_profile` FOREIGN KEY (`profile_id`) REFERENCES `profiles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- Optional: seed default profile (Unix ms = 2025-01-01 00:00:00 UTC)
-- INSERT INTO `profiles` (`id`, `name`, `role`, `currency`, `timezone`, `created_at`, `updated_at`) VALUES
-- (UUID(), 'Personal', 'personal', 'USD', 'UTC', 1735689600000, 1735689600000);
