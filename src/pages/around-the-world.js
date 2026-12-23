import React, { useEffect, useRef, useState } from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './around-the-world.module.css';

// Public landmark coordinates, not coordinates from the submitted photos.
const stickers = [
  {
    id: 'gornergrat',
    place: 'Gornergrat',
    country: 'Switzerland',
    flag: '🇨🇭',
    coordinates: [7.785, 45.983],
    date: 'November 2026',
    description: 'A little Dawarich sticker with a very big view of the Matterhorn.',
    photos: [
      { file: 'gornergrat-1.webp', alt: 'Dawarich sticker on a red pole overlooking the snow-covered Matterhorn and Gornergrat observatory' },
      { file: 'gornergrat-2.webp', alt: 'Close-up of the Dawarich sticker with the Matterhorn in the background' },
    ],
  },
];

function Globe({ onSelect, mapRef }) {
  const container = useRef(null);
  const [unavailable, setUnavailable] = useState(false);
  const mapStyle = useBaseUrl('/maps_maplibre/styles/light.json');
  const base = useBaseUrl('/img/around-the-world/');

  useEffect(() => {
    let disposed = false;
    let map;
    let markers = [];
    async function init() {
      try {
        const { default: maplibregl } = await import('maplibre-gl');
        await import('maplibre-gl/dist/maplibre-gl.css');
        if (disposed) return;
        map = new maplibregl.Map({
          container: container.current,
          style: mapStyle,
          center: [12, 38],
          zoom: container.current.clientWidth < 500 ? 0.7 : 1.6,
          minZoom: 0,
          maxZoom: 12,
          scrollZoom: false,
          attributionControl: false,
        });
        mapRef.current = map;
        map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
        map.addControl(new maplibregl.AttributionControl({
          compact: true,
          customAttribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> · <a href="https://protomaps.com/">Protomaps</a>',
        }));
        map.on('style.load', () => map.setProjection({ type: 'globe' }));
        map.once('load', () => {
          markers = stickers.map(sticker => {
            const pin = document.createElement('button');
            pin.type = 'button';
            pin.className = styles.pin;
            pin.setAttribute('aria-label', sticker.place + ', ' + sticker.country);
            pin.title = sticker.place;
            const preview = document.createElement('img');
            preview.src = base + sticker.photos[0].file;
            preview.alt = '';
            pin.append(preview);
            pin.addEventListener('click', () => onSelect(sticker));
            return new maplibregl.Marker({ element: pin, anchor: 'bottom', offset: [0, -6] })
              .setLngLat(sticker.coordinates)
              .addTo(map);
          });
        });
      } catch {
        if (!disposed) setUnavailable(true);
      }
    }
    init();
    return () => {
      disposed = true;
      markers.forEach(marker => marker.remove());
      map?.remove();
      mapRef.current = null;
    };
  }, [mapStyle, base, onSelect, mapRef]);

  return (
    <div className={styles.globe}>
      <div ref={container} className={styles.map} aria-label="Interactive globe of Dawarich sticker locations" />
      {unavailable && <p className={styles.fallback}>The globe is unavailable in this browser. You can still explore the photos below.</p>}
      <div className={styles.mapLabel}>🌍 &nbsp; {stickers.length} {stickers.length === 1 ? 'location' : 'locations'} to explore</div>
    </div>
  );
}

export default function AroundTheWorld() {
  const [selected, setSelected] = useState(stickers[0]);
  const [photo, setPhoto] = useState(0);
  const dialog = useRef(null);
  const mapRef = useRef(null);
  const base = useBaseUrl('/img/around-the-world/');
  const select = React.useCallback(sticker => {
    setSelected(sticker);
    setPhoto(0);
    const map = mapRef.current;
    if (map) {
      map.flyTo({
        center: sticker.coordinates,
        zoom: Math.max(9, map.getZoom()),
        duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1400,
      });
    }
    dialog.current?.showModal();
  }, []);

  function stepPhoto(direction) {
    setPhoto(index => (index + direction + selected.photos.length) % selected.photos.length);
  }

  return (
    <Layout title="Around the World" description="A little piece of Dawarich, wherever the journey takes us. Explore photos of stickers left by our community on their travels.">
      <Head>
        <meta property="og:image" content="https://dawarich.app/img/around-the-world/gornergrat-1.webp" />
      </Head>
      <main className={styles.page}>
        <header className={styles.header}>
          <div className={styles.eyebrow}>THE DAWARICH COMMUNITY</div>
          <h1>Around the world<span>.</span></h1>
          <p>Every journey leaves a little mark. Here we share photos of Dawarich stickers our users leave behind on their travels, one place at a time.</p>
        </header>
        <Globe onSelect={select} mapRef={mapRef} />
        <p className={styles.exploreHint}>Click a photo on the globe to explore its story. {stickers.map(sticker => (
          <button type="button" className={styles.locationLink} key={sticker.id} onClick={() => select(sticker)}>{sticker.flag} {sticker.place}</button>
        ))}</p>
        <dialog ref={dialog} className={styles.lightbox} aria-labelledby="sticker-title"
          onClick={event => { if (event.target === event.currentTarget) dialog.current.close(); }}
          onKeyDown={event => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault();
              stepPhoto(event.key === 'ArrowLeft' ? -1 : 1);
            }
          }}>
          <div className={styles.lightboxBody}>
            <button type="button" className={styles.close} aria-label="Close photo gallery" onClick={() => dialog.current.close()} autoFocus>×</button>
            <div className={styles.imageStage}>
              <img className={styles.lightboxPhoto} src={base + selected.photos[photo].file} alt={selected.photos[photo].alt} />
              {selected.photos.length > 1 && <>
                <button type="button" className={styles.previous} onClick={() => stepPhoto(-1)} aria-label="Previous photo">‹</button>
                <button type="button" className={styles.next} onClick={() => stepPhoto(1)} aria-label="Next photo">›</button>
              </>}
            </div>
            <div className={styles.caption}>
              <p className={styles.location}>{selected.flag} {selected.country} · {selected.date}</p>
              <h2 id="sticker-title">{selected.place}</h2>
              <p>{selected.description}</p>
              <div className={styles.thumbnails} aria-label="Choose a photo">
                {selected.photos.map((item, index) => (
                  <button type="button" key={item.file} onClick={() => setPhoto(index)} aria-pressed={photo === index} aria-label={'View photo ' + (index + 1)}>
                    <img src={base + item.file} alt="" width="56" height="56" />
                  </button>
                ))}
                <span aria-live="polite">{photo + 1} / {selected.photos.length}</span>
              </div>
            </div>
          </div>
        </dialog>
        <aside className={styles.invitation}>
          <h2>Where will Dawarich go next?</h2>
          <p>Taking a sticker on your next adventure? Find a place where stickers are welcome, snap a photo, and send it to us with the location and permission to share it here.</p>
          <a href="mailto:hi@dawarich.app?subject=Dawarich%20Around%20the%20World" className="button button--primary">Share your photo</a>
        </aside>
      </main>
    </Layout>
  );
}
