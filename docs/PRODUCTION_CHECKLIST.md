# CareOS - Production Operations & Deployment Runbook

This document serves as the master checklist, operational runbook, and backup protocol guide for deploying CareOS to production environments.

---

## ⚠️ 1. Known Limitations & Future Roadmap

To ensure transparency for QA leads, developers, and deployment engineers, the following table lists current technical boundaries alongside planned future enhancements.

| Limitation Category | Description / Current Behavior | Mitigating Solution / Future Roadmap |
| :--- | :--- | :--- |
| **Generative AI** | Bypasses live Gemini services and falls back to deterministic local rule-based simulation if `GEMINI_API_KEY` is not set on the environment. | Added an administrative UI banner prompting users to configure API keys, with plans for a custom local fine-tuned model container. |
| **Iframe Sandbox Constraints** | Standard browsers restrict access to camera, microphone, and geolocation APIs when CareOS is rendered inside a sandboxed `<iframe>` layout. | Inform users with visual alerts to click the "Open in New Tab" anchor to restore secure native device inputs. |
| **Offline Data Merging** | While offline, `dbSim` caches clinical records locally. If multiple devices edit a patient concurrently, conflict resolution is basic. | Future roadmap includes implementing conflict-free replicated data types (CRDTs) to auto-merge conflicting edits. |
| **HL7/FHIR Integrations** | CareOS records are structured inside custom JSON schemas, lacking standardized medical export protocols. | Roadmap v1.5 includes dedicated HL7/FHIR interface engines mapping patient charts to international EHR registries. |
| **Billing Codes** | Invoice generation uses local currency symbols and descriptive lines, lacking automatic coding linkages. | Integrate automatic clinical mapping to standard ICD-11 diagnostic classifications and SNOMED-CT codes. |

---

## 💾 2. Disaster Recovery & Backup Plan

EHR platforms manage highly sensitive personal health information (PHI) requiring robust, zero-data-loss protection policies.

### A. Database Backup Strategy
1. **Daily Logical Backups**: Configure automated cron jobs in Supabase to run `pg_dump` every 24 hours. Dumps must be compressed, encrypted via AES-256, and pushed to offsite, cold-storage AWS S3 buckets with a 30-day retention policy.
2. **Point-In-Time Recovery (PITR)**: Enable PITR on production enterprise Supabase databases. This records continuous Write-Ahead Logs (WAL) allowing database reconstruction to any millisecond within the past 14 days.
3. **Automated Weekly Verification**: Run a weekly automated restore script that boots a temporary PostgreSQL instance, imports the latest backup, and runs verification checks to ensure backup integrity.

### B. Backup Command Blueprints (Database Administrator SOP)
To execute manual emergency logical database backups:
```bash
# Export schema and data from production Supabase database
PGPASSWORD=$SUPABASE_DB_PASSWORD pg_dump -h $SUPABASE_DB_HOST -U postgres -d postgres -F c -b -v -f careos_emergency_backup_$(date +%F).dump
```

To restore the logical backup to a recovery instance:
```bash
# Emergency restore of backup dump
PGPASSWORD=$RECOVERY_DB_PASSWORD pg_restore -h $RECOVERY_DB_HOST -U postgres -d postgres -v careos_emergency_backup_xxxx-xx-xx.dump
```

---

## 🚀 3. Pre-Flight Production Deployment Checklist

Perform these checks before executing production builds and routing live clinical traffic:

### A. Core Environment Variables
* [ ] Verify `NODE_ENV=production` is defined in the hosting server configuration.
* [ ] Confirm `SUPABASE_URL` and `SUPABASE_ANON_KEY` point to the production database instance.
* [ ] Confirm `GEMINI_API_KEY` is present on the server environment and is *never* prefixed with `VITE_` (preventing exposure to clients).
* [ ] Verify that `.env.example` documents all parameters and contains absolutely no raw, live secrets.

### B. Database & Storage Hardening
* [ ] Verify that `schema.sql` has been executed on the production Supabase database.
* [ ] Confirm that **Row-Level Security (RLS)** is enabled on all tables (`alter table <name> enable row level security;`).
* [ ] Verify that default Supabase table rules have been tightened, disabling public write operations unless authenticated.
* [ ] Create secure buckets inside Supabase Storage for medical document uploads, disabling public read access except via authenticated, short-lived signed URLs.

### C. Authentication Security
* [ ] Disable the "Enable signup" toggle in Supabase Auth Settings to prevent unauthorized public registrations (staff must be invited by Practice Owners).
* [ ] Configure custom clinic SMTP transaction email servers to prevent registration invites from going to spam.
* [ ] Set secure redirection URLs, ensuring callback tokens map to the production domain.

### D. Client Build & Assets
* [ ] Run `npm run build` and ensure no TypeScript compile or CSS bundling errors occur.
* [ ] Confirm that `public/manifest.json` contains valid icons, responsive background configurations, and launch layouts.
* [ ] Verify that `public/sw.js` (Service Worker) successfully registers in production and caches critical shell layouts.
* [ ] Test that the `/public/robots.txt` crawler file correctly blocks public indexers from reading private dashboards (`/api/`, `/audits/`, `/superadmin/`).
* [ ] Confirm that `/public/sitemap.xml` has been updated with the live production domain URL.
