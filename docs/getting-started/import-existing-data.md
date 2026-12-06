---
sidebar_position: 3
title: Import Existing Data
description: Import location history from Google Takeout, OwnTracks, GPX files, Foursquare Swarm, and other sources into Dawarich.
---

# Import existing data

Dawarich supports importing data from various sources. You can import data from Google Takeout, OwnTracks, GPX routes, Foursquare Swarm, and Dawarich.

:::tip

Looking for Strava, Garmin, Polarsteps, Google Photos, KML, CSV or PhotoPrism? See [Get your data out of other apps](/docs/getting-started/import-sources) for step-by-step export guides for every source Dawarich supports.

:::

:::note

Importing process also starts reverse geocoding process for each point imported. This process can take a while, depending on the number of points imported. For more info on reverse geocoding, refer to the [Reverse geocoding guide](/docs/self-hosting/configuration/reverse-geocoding).

:::

To import a file, open **My data → Imports** in Dawarich, click **New import**, choose one or more files and click **Create Import**. You don't need to tell Dawarich what the file is: the format of each file is detected automatically. The import runs in the background, and the Imports page shows its status.

![Imports](./new-import.png)

## Import your Google Timeline

Google no longer keeps your Timeline in your Google account: it lives on your phone. So you export it from the phone, then upload the file to Dawarich. It takes about five minutes.

### Step 1: Find where your Timeline is

- **You see your Timeline in the Google Maps app on your phone.** This is most people. Go to [Step 2](#step-2-export-your-timeline-from-your-phone).
- **You already have an old Google Takeout archive** with a `Location History` folder in it, downloaded before Google moved Timeline to phones. Go to [Step 2 (alternative)](#step-2-alternative-use-an-old-google-takeout-archive).

Not sure? Open Google Maps on your phone, tap your profile picture, then **Your Timeline**. If your past trips are there, use Step 2.

Requesting a new Google Takeout on a computer won't help: for most accounts it no longer contains Timeline data, or only a text file saying the data is encrypted.

### Step 2: Export your Timeline from your phone

You need Google Maps 11.106 or later on Android, or 6.93 or later on iPhone.

#### Android

1. Open the phone's **Settings** app. This is the system settings, not the settings inside Google Maps.
2. Tap **Location**, then **Location services**, then **Timeline**.
3. If you have more than one Google account, choose the one whose Timeline you want.
4. Tap **Export Timeline data**, then **Continue**.
5. Choose a folder, for example **Downloads**, and tap **Save**. Wait for the "Export complete" notification.

The file is usually called `Timeline.json`.

If you land on the **Activity controls** page of your Google account instead, your account still uses the old Timeline: use [Google Takeout](#step-2-alternative-use-an-old-google-takeout-archive).

#### iPhone and iPad

1. Open **Google Maps**.
2. Tap your profile picture (or initial) in the top right, then **Settings**, then **Location & Privacy**.
3. Tap **Export Timeline data**.
4. In the share sheet, tap **Save to Files**, choose a folder and tap **Save**.

The file is called `location-history.json`.

:::tip

Several years of Timeline can be a file of hundreds of megabytes. That is normal. If your connection is slow, zip the file first: Dawarich unpacks `.zip` files by itself.

:::

### Step 2 (alternative): Use an old Google Takeout archive

Use this if you downloaded your Location History with [Google Takeout](https://takeout.google.com/) before Google moved Timeline to phones.

1. Find the archive Google gave you. It is named like `takeout-20240115T101500Z-001.zip`.
2. If the archive contains only your location data, upload the whole `.zip` in Step 3. Dawarich finds the location files inside and skips the rest.
3. If the archive contains all of your Google data and is too big to upload, unpack it. In `Takeout/Location History` (in newer archives `Location History (Timeline)`) you will find:
   - `Records.json`: every point Google recorded. Often hundreds of megabytes.
   - `Semantic Location History/<year>/<year>_<MONTH>.json`, for example `2019_MARCH.json`: your visits and trips, one file per month. You can select all of them at once.

   Upload `Records.json`, the monthly files, or both. Skip `Settings.json` and `Timeline Edits.json`: they hold no points Dawarich can use.

### Step 3: Upload the file to Dawarich

1. Copy the file to your computer if you can, for example with AirDrop, Google Drive or a USB cable. You can also upload straight from the phone's browser.
2. Sign in to Dawarich and open **My data → Imports**.
3. Click **New import**.
4. Choose your file. You can select several files, or a `.zip`, in one go.
5. Click **Create Import** and keep the page open until the upload finishes.

### Step 4: Check the result

1. On the **Imports** page, wait until the status of your import changes to **Completed**. A large Timeline can take from a few minutes to an hour.
2. Open the **Map** and pick a date from your history in the date selector at the top. The map opens on today, so your old trips won't show until you move to their dates.

### If something goes wrong

- **"Your Google Timeline data is encrypted"**: the file came from Google Takeout, and Google encrypts Timeline there. Export from the phone instead ([Step 2](#step-2-export-your-timeline-from-your-phone)).
- **"This file contains your Google Maps settings"** or **"Timeline Edits format is not yet supported"**: you picked `Settings.json` or `Timeline Edits.json`. Upload `Records.json` or the monthly files instead.
- **A `.gz` file is rejected**: Dawarich does not unpack `.gz`. Unpack it on your computer, or repack it as `.zip`.
- **The import status is Failed**: hover the warning icon next to the status, or open the import, to see the reason. If it doesn't help, ask in our [Discord](https://discord.gg/pHsBjpt5J8) or on [GitHub](https://github.com/Freika/dawarich/discussions).
- **The import is completed, but the map is empty**: check the date selector. The map shows today by default.

## Other sources

### OwnTracks and Dawarich

OwnTracks is a mobile application and also a server application that allows you to visualize your location history. Dawarich can import data from OwnTracks in `.rec` format.

Select `OwnTracks` as the source of your data and select the `.rec` file to upload.

Hit "Create Import" and your data will be imported in the background.

### GPX routes

GPX is a common format for storing GPS data. You can import your GPX routes to Dawarich. Important: Dawarich imports recorded routes, not planned ones — a route you plotted in advance (`<rte>`) is ignored. Saved waypoints are imported as places; see [Waypoints and favourites](#waypoints-and-favourites) below.

Select `GPX` as the source of your data and select the GPX file to upload.

Hit "Create Import" and your data will be imported in the background.

#### Waypoints and favourites

A GPX file can hold two different kinds of data: a recorded track (`<trkpt>`) and individual waypoints (`<wpt>`). Apps such as OsmAnd+ export your saved favourites as a waypoint-only file, usually named `favourites.gpx`.

Dawarich imports both:

- **Trackpoints** become location points on your timeline, and count towards your distance and statistics.
- **Waypoints** become [places](/docs/features/visits-and-places), and are shown on the map. They never become timeline points, so a favourite you saved while browsing the map at home will not invent a visit or add distance you never travelled.

If a waypoint has a category, that category becomes a tag on the place, so you can show and hide groups of favourites on the map. Colours set in the source app are carried over to newly created tags; a tag you already styled yourself is never repainted. Favourites are never added to a tag that has a privacy zone radius — an imported file cannot widen a privacy zone, so your existing shared links keep showing what they showed before. You can attach such a tag yourself afterwards if you want to.

Waypoints are matched on re-import by name and position, so importing an updated `favourites.gpx` adds only what is new instead of duplicating everything. This means you can point the [import watcher](/docs/self-hosting/monitoring/watcher) at a favourites file and let it stay in sync as you add favourites on your phone.

:::note

A GPX file that contains only waypoints imports 0 points, which is expected — look for the results under Places rather than on your timeline.

:::

### Foursquare Swarm

Dawarich imports your check-in history from a Foursquare data export. The export covers both Swarm and the old Foursquare City Guide app.

#### Request the export

You need to be able to log in to your Foursquare account. If you can't, reset your password through Foursquare's support center first.

In the Swarm app:

1. Open your profile in the upper left corner.
2. Tap the gear icon, then **Privacy Settings**.
3. Scroll down and tap **Initiate Data Download Request**.

On the web:

1. Log in at [foursquare.com](https://foursquare.com) with your Swarm credentials.
2. Click your name in the upper right corner and open **Settings**.
3. Click **Privacy Settings**, then **Initiate Data Download Request**.

You'll get an email from `noreply@legal.foursquare.com` confirming the request. When the export is ready, a second email arrives with a download link. Foursquare says this takes up to 7 days. The download is a ZIP archive.

#### Import it

Upload the ZIP archive as it is on the Imports → New Import page; you don't need to unpack it. Dawarich finds the `checkins1.json`, `checkins2.json`, … files inside and creates one import per file. Everything else in the archive (tips, ratings, photos, account details) is skipped. You can also upload the `checkins*.json` files on their own.

What you get:

- **Points.** Every check-in becomes a location point at the spot where you checked in.
- **Visits and places.** Every check-in at a venue becomes a [visit](/docs/features/visits-and-places) at a place named after that venue. Check-ins at the same venue share one place.
- **Visit length.** The export only records when you checked in, not when you left. Dawarich ends each visit at your next check-in, and after at most two hours.

Check-ins without a venue (a text-only check-in) become points but not visits. Photos and the passive visits Swarm recorded in the background are not imported.

Importing the same export twice doesn't create duplicates.

### Immich

Immich is a self-hosted Self-hosted photo and video management solution. But more importantly, it provides access to photos and videos EXIF data. Dawarich can import location history data from Immich. To import data from Immich, you need to provide a URL to your Immich instance and an API key. Then just click "Import Immich data" button on the Imports page of your Dawarich instance and your data will be imported in the background.

### Importing GPS coordinates from photos

*This guide was originally written by Andrei Ivnitskii*

This process is useful for adding points of interest from memorable locations into Dawarich, especially when Google Location History is unavailable or was not initially enabled.

Requirements:
- Mac OS operating system
- exiftool software installed
- exiftool template created

Steps to Import GPS Coordinates into Dawarich:

1. Download and install exiftool from the [official website](https://exiftool.org/).
2. Create an empty template text file, name it as `gpx.fmt` and paste the code provided below into it.
```
#------------------------------------------------------------------------------
# File:         gpx.fmt
#
# Description:  Example ExifTool print format file to generate a GPX track log
#
# Usage:        exiftool -p gpx.fmt -ee3 FILE [...] > out.gpx
#
# Requires:     ExifTool version 10.49 or later
#
# Revisions:    2010/02/05 - P. Harvey created
#               2018/01/04 - PH Added IF to be sure position exists
#               2018/01/06 - PH Use DateFmt function instead of -d option
#               2019/10/24 - PH Preserve sub-seconds in GPSDateTime value
#
# Notes:     1) Input file(s) must contain GPSLatitude and GPSLongitude.
#            2) The -ee3 option is to extract the full track from video files.
#            3) The -fileOrder option may be used to control the order of the
#               generated track points when processing multiple files.
#------------------------------------------------------------------------------
#[HEAD]<?xml version="1.0" encoding="utf-8"?>
#[HEAD]<gpx version="1.0"
#[HEAD] creator="ExifTool $ExifToolVersion"
#[HEAD] xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
#[HEAD] xmlns="http://www.topografix.com/GPX/1/0"
#[HEAD] xsi:schemaLocation="http://www.topografix.com/GPX/1/0 http://www.topografix.com/GPX/1/0/gpx.xsd">
#[HEAD]<trk>
#[HEAD]<number>1</number>
#[HEAD]<trkseg>
#[IF]  $gpslatitude $gpslongitude
#[BODY]<trkpt lat="$gpslatitude#" lon="$gpslongitude#">
#[BODY]  <ele>$gpsaltitude#</ele>
#[BODY]  <time>${gpsdatetime#;my ($ss)=/\.\d+/g;DateFmt("%Y-%m-%dT%H:%M:%SZ");s/Z/${ss}Z/ if $ss}</time>
#[BODY]</trkpt>
#[TAIL]</trkseg>
#[TAIL]</trk>
#[TAIL]</gpx>
```
3. Create a separate directory for the photos from which you want to extract coordinates.
4. Move the necessary photos and `gpx.fmt` template to this directory.
5. Open Terminal and navigate to the directory containing the photos.

Command to Execute:
```
exiftool -if '$gpsdatetime' -fileOrder gpsdatetime -p ./gpx.fmt -d %Y-%m-%dT%H:%M:%SZ *JPG > output.gpx
```

Note: Ensure that exiftool is properly installed on your system, and the file 'gpx.fmt' is located in the same directory as the photos.

6. GPX-track based on photo's GPS-coordinates and dates will be placed as `output.gpx` file into the same directory.
7. Go to Dawarich webpage, select Imports, click "New Import" button, select source — gpx and choose `output.gpx` file.
8. After the import processed all GPX-points will be added to Dawarich map.
