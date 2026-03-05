# Security Model  
## Personal Financial Management & Life-Goal Advisory System

**Principles:** Desktop-first; local data sovereignty; encryption at rest and in transit; least privilege; no sensitive data in logs.

---

## 1. Authentication

### 1.1 Local (Primary)

- **Unlock mechanism:** PIN or password (user choice).  
- **Storage:**  
  - Derive key via **PBKDF2** or **Argon2** (salt + user secret).  
  - Store only salt and key-derivation params; never store raw PIN/password.  
- **Lock:** After idle timeout or explicit lock; re-prompt for PIN/password to unlock.  
- **Optional:** Biometric unlock (Windows Hello, Touch ID) where available; still require PIN/password as fallback.

### 1.2 Cloud (Optional, for Sync)

- **OAuth2 / OIDC** with a trusted IdP (e.g. Google, Microsoft, custom).  
- **Tokens:** Access token (short-lived) + refresh token (long-lived, stored encrypted).  
- **Use:** Authenticate sync service only; not used for local app unlock.

### 1.3 Role-Based Profiles

- **Roles:** `personal`, `business`, `family`.  
- **Scope:** Data isolation per profile; user can switch profile.  
- **Future:** Multi-user (e.g. family) with per-user credentials and profile permissions.

---

## 2. Data Protection

### 2.1 Encryption at Rest

- **SQLite DB:**  
  - Option A: **SQLCipher** (encrypted SQLite).  
  - Option B: Encrypt DB file with **AES-256-GCM** using key derived from user secret; decrypt on load, encrypt on save.  
- **Key management:**  
  - Master key derived from PIN/password.  
  - Optional: use OS keychain (Windows Credential Manager, macOS Keychain) to store a key-encryption key (KEK); app key encrypted with KEK.  
- **Backups:** Same encryption (AES-256-GCM); key from user secret or same KEK.

### 2.2 Encryption in Transit

- **HTTPS only** for any API calls (AI, sync, updates).  
- **TLS 1.2+**; certificate validation; no custom bypass.

### 2.3 Sensitive Data Handling

- **No logging** of: PIN, password, tokens, full account numbers, transaction memos (or truncate).  
- **Memory:** Clear buffers (e.g. password input) after use where feasible.  
- **Clipboard:** Avoid storing secrets in clipboard longer than necessary.

---

## 3. Application Security

### 3.1 Input Validation

- Validate all user input (amounts, dates, strings).  
- Use parameterised queries / ORM to prevent SQL injection.  
- Sanitise data before rendering (XSS) in any embedded webviews.

### 3.2 Dependency Hygiene

- **Dependencies:** Regular updates; use `npm audit` / `cargo audit`.  
- **Supply chain:** Prefer well-maintained packages; lockfile integrity.

### 3.3 Desktop-Specific (Electron / Tauri)

- **Electron:**  
  - `nodeIntegration` off in renderer; use `contextBridge` for exposed APIs.  
  - `sandbox` enabled; least privilege.  
  - Validate `openExternal` / `shell` usage.  
- **Tauri:**  
  - Restrict IPC commands via allowlist; validate inputs in Rust.  
  - Principle of least privilege for FS and network.

---

## 4. Sync & Cloud Security

- **E2E encryption (recommended):** Encrypt data client-side before upload; server stores only ciphertext.  
- **Authentication:** OAuth2/OIDC for sync service.  
- **Transport:** TLS only.  
- **Conflict resolution:** Prefer server-side merge rules; no plaintext comparison on server if E2E.

---

## 5. Backup & Export

- **Backups:** Encrypted (AES-256-GCM); user chooses location.  
- **Exports (PDF/Excel):**  
  - Stored in user-selected path; app does not auto-upload.  
  - Optional: “Exclude sensitive fields” for sharing.

---

## 6. Audit & Compliance

- **Audit log (optional):** Local-only log of security-relevant events (e.g. unlock failure, backup create, restore).  
- **Retention:** Configurable; no off-device audit by default.  
- **Compliance:** Design for GDPR-style data minimisation and user control (export, delete).

---

## 7. Security Checklist (Pre-Release)

- [ ] No secrets in source or config; use env vars / secure storage.  
- [ ] DB and backups encrypted at rest.  
- [ ] All external traffic over TLS.  
- [ ] Input validation and parameterised queries.  
- [ ] No sensitive data in logs.  
- [ ] Dependencies audited and updated.  
- [ ] Electron/Tauri hardening applied.  
- [ ] Unlock/lock and idle timeout working.  
- [ ] Backup/restore tested with encrypted backups.

---

*Next: [07_SCALABILITY_PLAN.md](./07_SCALABILITY_PLAN.md).*
