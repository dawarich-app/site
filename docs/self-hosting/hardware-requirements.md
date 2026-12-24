---
sidebar_position: 3
title: Hardware Requirements
description: Minimum hardware requirements for self-hosting Dawarich, including RAM, CPU, and disk space recommendations.
---

# Hardware requirements

Dawarich is a web application that can be hosted on an AMD64 or ARM64 server under Ubuntu or Synology OS. Here are the hardware requirements for hosting Dawarich:

- 2GB RAM
- 1 CPU core
- At least 10GB disk space

Since 1.17.0 the web app and background jobs share one container. On an instance with 100,000 points it uses about 240 MiB at idle and around 400 MiB under load, and large JSON imports no longer need memory in proportion to the file size. The 2 GB recommendation leaves room for PostgreSQL, Redis and big imports.

The default `docker-compose.yml` limits `dawarich_app` to one CPU core and 4 GB of memory. Change the limits with `APP_CPU_LIMIT` and `APP_MEMORY_LIMIT` in your `.env` file, or set the `resources` parameter in `docker-compose.yml` directly:

```yaml
    deploy:
      resources:
        limits:
          cpus: '1.00'    # Limit CPU usage to one core
          memory: '4G'    # Limit memory usage to 4GB
```

From time to time, new releases include resource-intensive data migrations. Make sure you provide enough resources to handle these migrations.

## Running on an SD card

Redis in the default `docker-compose.yml` saves a snapshot of its data to disk after 900 seconds if at least 1 key changed, or after 300 seconds if at least 10 keys changed. Dawarich writes to Redis even when nobody is using it: the Redis healthcheck increments a key every 10 seconds, and the background job processor records a heartbeat just as often. An idle instance therefore still writes a full snapshot about every 5 minutes. On an SSD this does no harm, but over months it wears out an SD card.

To write less often, replace both `--save` rules of the `dawarich_redis` service with a single hourly rule:

```yaml
  dawarich_redis:
    command: >
      redis-server
      --save 3600 1
      --appendonly no
```

Apply it with `docker compose up -d dawarich_redis`.

The cost: Redis holds the background job queue. After a power cut or crash, jobs queued since the last snapshot are lost, which can be up to an hour of them, such as a pending import or a statistics recalculation. Start those again by hand. Your location data is stored in PostgreSQL and is not affected.
