---
title: Cleaning up recursive KMZ import names
sidebar_position: 40
description: Check and retry the background migration that shortens repeated temporary KMZ filenames in imports and notifications.
---

# Cleaning up recursive KMZ import names

If an import name contains hundreds of copies of `_source.kmz (from …)`, an older version of Dawarich may have imported a temporary archive again while extracting a KMZ file. Notifications can contain the same repeated text. PostgreSQL can compress these values on disk, but a logical backup expands them before the backup client compresses the archive.

**The cleanup runs automatically when you upgrade to a release that includes the KMZ cleanup migration.** You only need to retry it if the job failed or could not be queued.

## Before you upgrade

1. [Back up your instance](./backup-and-restore.md) and make sure you can restore it. Rolling back the Rails migration cannot reconstruct the original text.
2. Allow space for new row versions and PostgreSQL write-ahead logs. The job processes up to 250 records per batch and can temporarily increase disk activity and replication traffic.
3. Upgrade the app and any separate workers together. The default Docker Compose setup runs [background jobs](../configuration/background-jobs.md) inside `dawarich_app`. If you run Sidekiq separately, make sure it processes the `data_migrations` queue.

## What changes

The job removes consecutive temporary archive names with matching closing parentheses. It keeps the extracted filename and outer archive name. For example, an import with ID 42 changes from

```text
doc.kml (from _source.kmz (from _source.kmz (from trip.kmz)))
```

to

```text
doc.kml (from trip.kmz) [KMZ #42]
```

The suffix distinguishes imports with the same short name. The job skips ambiguous chains, single wrappers and names already taken by another import on the same account. If the imported file was itself the temporary archive, one wrapper remains.

Only `imports.name` and `notifications.content` change. Files, points, notification formatting and read status stay intact. The cleanup sends no new notifications.

## Verify the cleanup

Check a previously affected import and its notifications after the job finishes. To compare the amount of text before and after the upgrade, run this optional read-only query on the application database both times. It returns totals in bytes without exposing filenames or notification contents.

```sql
SELECT 'imports' AS source, sum(octet_length(name)) AS bytes FROM imports
UNION ALL
SELECT 'notifications', sum(octet_length(content)) FROM notifications;
```

These totals measure uncompressed text. Autovacuum makes old space reusable, so database files may stay the same size even when a logical export gets much smaller. Check your next backup and test restoring it.

## Retry a failed cleanup

If the upgrade logs contain `Could not enqueue KMZ cleanup`, check Redis and the worker first. In Sidekiq, check whether `DataMigrations::CompactRecursiveKmzJob` is queued, running or scheduled for retry. If it is, let the worker process it. Otherwise, wait until Redis and the worker are available. From the directory containing your Compose file, run the following command on the upgraded instance.

```sh
docker compose exec dawarich_app bundle exec rails runner 'DataMigrations::CompactRecursiveKmzJob.perform_later'
```

Replace `dawarich_app` if you renamed the service. This command queues the job. Running it again after a partial failure leaves already repaired records intact.

If you need the exact original values, restore the pre-upgrade backup to a separate database and compare affected records by ID before restoring individual fields.
