---
sidebar_position: 6
title: Reverse Geocoding
description: Configure reverse geocoding in Dawarich using optional ChibiGeo guest access, Photon, Geoapify, Nominatim or a self-hosted service to convert coordinates to addresses.
---

# Reverse geocoding

Reverse geocoding is the process of converting geographic coordinates into a human-readable address. Reverse geocoding is disabled until a geocoding service is available.

On versions with **Instance settings → Map matching**, Dawarich can [reuse Atlas or ChibiGeo](./map-matching.md#share-a-connection) for geocoding even when matching is off. An explicit geocoder takes priority. To prevent automatic lookups when no geocoder is configured, turn off sharing under **Photon** or set `GEOCODING_USE_MAP_MATCHING=false`.

## ChibiGeo without an account

[ChibiGeo](https://chibigeo.com) is run by the Dawarich team. On versions with **ChibiGeo community access**, self-hosted servers can request free access for personal, non-commercial use while enrollment is open. Leave the Photon host and key unset for this option. You do not need to edit Compose.

After creating the first administrator on a new server without a provider, choose one of the following options.

- **Enable ChibiGeo** requests access for everyone on this server. Lookups start only after ChibiGeo accepts the installation.
- **Skip** leaves access off. Administrators will see a setup link in map search. Closing the page has the same effect.
- **Disable** leaves access off and hides the reminder.

On an existing installation, open **Instance settings → Geocoding** to choose or change providers. Upgrading does not enroll your server. An environment variable that selects a provider takes precedence over a provider saved in settings. Check the shared map matching connection too. Saving another provider in settings or starting the web server or worker with another provider configured disables guest access and stops any history run. Removing the provider later leaves guest access off until an administrator enables it again.

### What gets sent

Tell the people using your server before enabling access. ChibiGeo receives coordinates for address lookups, search text with optional nearby coordinates or a search area, and a persistent installation ID. The geocoder runs in Germany. Cloudflare can handle traffic outside the EU/EEA. Read the [privacy policy](https://chibigeo.com/privacy-policy/) and [terms](https://chibigeo.com/terms-and-conditions/). Members can check the provider under **Settings → Integrations**.

Dawarich can look up addresses automatically for new tracking points and for new places without an address created when you manually add a confirmed visit. Creating a place directly in **Places** does not trigger a guest lookup. For older data, open **Geocode history with ChibiGeo** in Instance settings. Choose a user, points or places, and up to 10,000 records. Including imports, restored data and records of unknown origin requires a separate checkbox. Places with a saved address are excluded even when you include imports. The selection is fixed when you start. You can stop the run from the same page. Requests already sent cannot be recalled.

### Limits and recovery

The installation shares up to **2,500 lookups per UTC day** across all users. A public IPv4 address or IPv6 /64 shares the same daily ceiling across installations. Another server behind the same NAT or VPN can use some of that allowance. Background work makes at most 2,400 attempts per UTC day and leaves a reserve of 100 for interactive search. Shared service limits can also delay requests.

Check **Instance settings** for the last known balance, local reset time and installation ID. A temporary limit pauses work. If enrollment closes, previously admitted installations can still reconnect. A service pause or a block can still prevent access. For a block, contact ChibiGeo with the installation ID. Never send your secret, API key or backup.

**Disable ChibiGeo** stops new requests and cancels history processing. Dawarich keeps saved results and the installation ID and encrypted secret. Back up the database and Rails encryption keys together. Restoring both lets the server reuse its identity. Copies share the quota and any block. If you lose the pair, a new installation is subject to admission. To request deletion of the remote registration, follow the [ChibiGeo privacy policy](https://chibigeo.com/privacy-policy/). Deletion ends the right to reconnect when enrollment is closed.

## Other providers and API keys

To use a ChibiGeo account instead, [create a key](https://app.chibigeo.com/users/register) and configure Photon with `PHOTON_API_HOST=app.chibigeo.com/v1/photon`, `PHOTON_API_KEY` and `PHOTON_API_USE_HTTPS=true`. Keep your key private.

Currently, Dawarich supports the following options for reverse geocoding services:

- [chibigeo](https://chibigeo.com) (**recommended** — hosted by the team behind Dawarich, worldwide coverage, Photon-compatible)
- [Geoapify](https://www.geoapify.com/) (free, limited usage, see [Geoapify pricing](https://www.geoapify.com/pricing))
- [Photon](https://photon.komoot.io/) (free, limited usage, [1 request per second](https://photon.komoot.io/))
- [Self-hosted Photon](#setting-up-your-own-reverse-geocoding-service) (free, unlimited usage)
- [Nominatim](https://nominatim.org/) (free, limited usage, see [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/)) or [self-hosted](https://github.com/mediagis/nominatim-docker) Nominatim instance (free, unlimited usage)

Please make sure you have read and understood the pricing and usage limits of each service before choosing one.

If you don't want to be limited by the number of requests per second, and you don't want to host your own reverse geocoding service, you can support Dawarich development on [Patreon](https://www.patreon.com/c/freika/membership) and use the Photon API instance hosted by Freika without any limits.

:::warning

Since https://photon.komoot.io/ is a free service with limited usage, in order to decrease the load on the service, I strongly encourage you to host your [own reverse geocoding service](#setting-up-your-own-reverse-geocoding-service), or use the Photon API [for Patreon supporters](#using-photon-api-for-patreon-supporters), to support Dawarich development.

:::

:::danger

Please be aware that any external reverse geocoding service should be used at your own risk. There is no way to be sure that your data is not being used for other purposes than reverse geocoding. Hosting your own reverse geocoding service is the safest option.

:::


## How to enable reverse geocoding

Configure the service in **Instance settings** or pass its environment variables to the application and worker as shown below.


<details>
  <summary>Show me!</summary>

  ```yml

  networks:
    dawarich:
  services:
    dawarich_app:
      image: freikin/dawarich:latest
      ...
      environment:
        RAILS_ENV: production
        ...
        APPLICATION_PROTOCOL: http
        PHOTON_API_HOST: photon.yourdomain.com
        PHOTON_API_KEY: your_photon_api_key # If you're using Photon API instance for Patreon supporters
        PHOTON_API_USE_HTTPS: true # or false if you want to use HTTP instead of HTTPS
      logging:
      ...
  ```
</details>

If you're using Geoapify, you need to provide the `GEOAPIFY_API_KEY` environment variable instead of `PHOTON_...` variables.

If you run a [separate worker](/docs/self-hosting/configuration/background-jobs#running-a-separate-worker), set the same variables on `dawarich_sidekiq` — it is the container that does the lookups.

## Using Photon API for Patreon supporters

If you support Dawarich development on [Patreon](https://www.patreon.com/c/freika/membership) (starting from `Buy me a Döner` tier), you can use the Photon API instance hosted by Freika without any limits. To do that, set the `PHOTON_API_KEY` environment variable to the key that you will receive on Patreon in private messages after signing up for `Buy me a Döner` tier. The `PHOTON_API_HOST` environment variable should be set to `photon.dawarich.app`.

If you're using reverse proxy that might override headers sent from your Dawarich instance, make sure that the `X-Api-Key` header is set to the correct value in your reverse proxy configuration.

:::info

This service is based on [Photon](https://github.com/komoot/photon), an open-source project distributed under the Apache 2.0 license.

The Service is provided "as is," without warranties of any kind, either express or implied, as specified under the Apache 2.0 license. We are not liable for any indirect, incidental, or consequential damages arising from your use of the Service.

**No logs or analytics are collected, except the ones required for the service to work. No user data is collected, stored, or shared with any third parties.**

The original authors retain all rights as specified in the license.

:::

## Setting up your own reverse geocoding service

If you want to use your own reverse geocoding service, you can do it by deploying your own instance of the [Photon](https://github.com/komoot/photon) service by Komoot on your server.

It is also possible to run your own Photon instance using Docker. If you want to create your own docker image, you can use this [guide](https://tonsnoei.nl/en/post/2023/03/20/set-up-your-own-geocoder-api/) by Ton Snoei to do so.

Alternatively, you can use the [Docker image provided by @rtuszik](https://github.com/rtuszik/photon-docker) which comes batteries included to automatically update the Index used by Photon from time to time. Instructions for installing his image can be found in his GitHub repository. Be aware, that that are different from the instructions provided by Ton Snoei, so please read them carefully.

:::warning Photon index languages
Dawarich asks Photon for English place names (`lang=en`) by default. If you build your own index and limit its languages, for example with the JSONL import in photon-docker, either include `en` in the list or tell Dawarich to ask for a language the index contains: set it under **Admin → Instance settings → Photon → Language**, or with the `PHOTON_API_LANGUAGE` environment variable. Use a two-letter code such as `nl`, or `default` for names in the local language. While the environment variable is set, it pins the value and the setting can't be changed in the web interface.

An index without the requested language answers Dawarich's requests with no results. A change applies only to new lookups, so a city may then appear twice in statistics, under its old and its new name.
:::

After you deploy your own instance of the Photon service, you need to set the `PHOTON_API_HOST` environment variable to the URL of your Photon service in the `docker-compose.yml` file. Here is an example of how to do it:

<details>
  <summary>Show me!</summary>

  ```yaml

  networks:
    dawarich:
  services:
    dawarich_app:
      image: freikin/dawarich:latest
      ...
      environment:
        RAILS_ENV: production
        ...
        APPLICATION_PROTOCOL: http
        PHOTON_API_HOST: photon.yourdomain.com # remove this line if you want to use the default Nominatim service
      logging:
      ...
  ```

</details>

Before Dawarich 0.9.0 the reverse geocoding process was fetching only city and country value for each point. Starting 0.9.0, a lot more data is fetched for each point, including street, house number, postal code, and more. This change was made to provide more detailed information about each point.

Here is an example of data that is fetched for each point:

```json
{
  "place_id": 127850637,
  "licence": "Data © OpenStreetMap contributors, ODbL 1.0. http://osm.org/copyright",
  "osm_type": "way",
  "osm_id": 718035022,
  "lat": "52.51450815",
  "lon": "13.350110811262352",
  "class": "historic",
  "type": "monument",
  "place_rank": 30,
  "importance": 0.4155071896625501,
  "addresstype": "historic",
  "name": "Victory Column",
  "display_name": "Victory Column, Großer Stern, Botschaftsviertel, Tiergarten, Mitte, Berlin, 10785, Germany",
  "address": {
    "historic": "Victory Column",
    "road": "Großer Stern",
    "neighbourhood": "Botschaftsviertel",
    "suburb": "Tiergarten",
    "borough": "Mitte",
    "city": "Berlin",
    "ISO3166-2-lvl4": "DE-BE",
    "postcode": "10785",
    "country": "Germany",
    "country_code": "de"
  },
  "boundingbox": [
    "52.5142449",
    "52.5147775",
    "13.3496725",
    "13.3505485"
  ]
}
```

Later on, reverse geocode data will be used to provide more insights into your location history data, as well as to provide more detailed information about your points on the map.
