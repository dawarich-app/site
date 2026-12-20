---
title: Map matching
description: Use Valhalla, Atlas or ChibiGeo to display recorded tracks along roads and paths. Compare routes and process older tracks within a request budget.
---

# Map matching

:::info Availability
This guide covers the map matching development branch. Check that your version includes **Instance settings → Map matching** before following these steps.
:::

Map matching adds a second path to a track. The new path follows nearby roads and trails where possible. Your GPS points, recorded path, distances and statistics stay unchanged.

## Choose a service

Map matching is off by default. When you enable it, Dawarich sends coordinates, timestamps, available GPS accuracy and travel mode to the selected service. This applies to all users unless you [limit the rollout](#test-with-a-small-group). Privacy zones affect the map display only. Choose a server you trust and tell users where their data will go.

:::warning Before saving Atlas or ChibiGeo

**Saving an Atlas URL or a ChibiGeo key can start sending address lookups and place searches to that service even while matching is off.** This applies when the selected provider is Atlas or ChibiGeo and you have no explicit geocoder. Atlas must serve Photon at `/api/v1/photon`. Valhalla only handles matching.

To keep geocoding off, uncheck **Use map matching settings when no geocoder is configured** under **Instance settings → Photon** before saving the connection, or set `GEOCODING_USE_MAP_MATCHING=false`. An explicit geocoder always takes priority.

:::

1. As an administrator, open **Instance settings → Map matching**.
2. Leave **Automatic** selected to [reuse a connection](#share-a-connection), or select a provider and supply its connection details.

   | Provider | What to enter |
   | --- | --- |
   | Valhalla | The base URL of a Valhalla server, such as `http://valhalla:8002`. Leave off `/trace_attributes`. |
   | Dawarich Atlas | The base URL of an Atlas server, such as `http://atlas:4567`. |
   | ChibiGeo | Your ChibiGeo API key. A successful connection test uses one matching request. |

3. Save the settings, then choose **Test connection**. Both the web app and the worker need access to the server.
4. Enable map matching and save again. New eligible tracks are processed in the background. Existing tracks stay as recorded until you request a history scan or reprocess them.

For direct Valhalla, build routing tiles for the area you travel in and enable `GET /status` and `POST /trace_attributes`. The connection test reads the server status. It cannot confirm coverage of a particular route. An Atlas server and a ChibiGeo key are optional when using Valhalla. In Docker, use the service name on the shared network. The address `localhost` inside the Dawarich container points to that container.

## Share a connection

If you already use ChibiGeo for Photon, **Automatic** uses the same API key for map matching. For an Atlas Photon host ending in `/api/v1/photon`, Dawarich uses the server URL before that suffix, including the port and any path prefix. A dedicated Atlas URL takes priority in automatic mode, followed by a matching key for ChibiGeo. Select a provider explicitly to override the automatic choice. Matching stays off until you enable it.

### Use ChibiGeo for matching and your own Photon for addresses

1. Under **Photon**, enter `photon:2322` as the host and turn **Use HTTPS** off for an internal HTTP server. Turn it on for a private HTTPS endpoint. Save.
2. Under **Map matching**, choose **ChibiGeo**, enter the key and save. Test the connection and enable matching when ready.

You can also supply `MAP_MATCHING_API_KEY` as a secret and set these environment variables on the app and worker.

```dotenv
PHOTON_API_HOST=photon:2322
PHOTON_API_USE_HTTPS=false
MAP_MATCHING_PROVIDER=chibigeo
MAP_MATCHING_ENABLED=true
```

Dawarich sends the shared key only to ChibiGeo. If your Photon server needs its own key, enter it under **Photon** or set `PHOTON_API_KEY`. To return to shared defaults, clear the custom host and its key and leave sharing checked. Shared values follow changes in the original connection.

## Configure through the environment

Nonempty environment variables lock the corresponding fields in Instance settings. For direct Valhalla, set these on the web app and any separate worker, then restart both.

```dotenv
MAP_MATCHING_PROVIDER=valhalla
VALHALLA_URL=http://valhalla:8002
MAP_MATCHING_ENABLED=true
MAP_MATCHING_CONCURRENCY=2
```

For Atlas use `MAP_MATCHING_PROVIDER=atlas` and `ATLAS_URL`. For ChibiGeo use `MAP_MATCHING_PROVIDER=chibigeo` and supply `MAP_MATCHING_API_KEY` through your deployment's secret management. If you manage [background jobs](./background-jobs.md) yourself, ensure a worker consumes the `map_matching` queue. The default concurrency is two.

## Match past tracks

In **Instance settings → Map matching**, save and enable the provider first. Under **Match past tracks**, verify the user ID, set a request limit and select **Start matching**. The form defaults to your own ID and 25 requests. You can set a limit from 1 to 1,000 per run. Each submission starts a separate run.

- The worker considers up to ten unprocessed tracks at a time in descending track ID order. It waits one minute between batches. Tracks that already have a processing status are left alone.
- Each supported section costs one matching request. A change of transport mode or a long section can require several requests for one track. If a track needs more than the remaining budget, the worker skips it and looks for smaller tracks. Run again with a higher limit to include it.
- A history run makes one attempt per section. Failed history requests are not retried automatically. The limit covers matching requests for this run only. It excludes status checks, connection tests, other scans and normal processing of new tracks.

For a first run, start with a small limit and check several routes before spending more quota. Disabling map matching stops new work and restores the recorded view. It cannot recall requests already sent.

## Compare a track

Open a processed track in the timeline and use **Route on map**. **Recorded** shows the GPS path. **Along roads** shows the adjusted path. **Compare** overlays the recorded path as a dashed line. Switching views does not send another matching request.

Walking, running, cycling, driving, bus and motorcycle sections are eligible. Unsupported sections and sections with poor coverage, large gaps or excessive detours keep their recorded path. A single track can contain both kinds of sections. The selector appears only when at least one section was accepted. Speed coloring, a time range that cuts through the track, or filtering by import can also show the recording.

## Test with a small group

As an administrator, open `/admin/flipper` before enabling map matching.

1. Enable `map_matching_shadow_mode` for everyone. With an empty sample, shadow mode sends no tracks.
2. In `map_matching_sample`, add each consenting tester as an individual actor. For user ID 42, enter `User;42`. Workers check membership again when a job starts.
3. To show a tester their results, add the same actor to `map_matching_preview`. Preview access alone never enrolls anyone in the sample.
4. Enable map matching in Instance settings.

Turning off shadow mode while map matching is enabled opens processing to all users. Disable matching first to end a trial without expanding it.
