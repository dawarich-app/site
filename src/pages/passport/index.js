import React, { useRef, useState } from 'react';
import Layout from '@theme/Layout';
import { SmartLink } from '@site/src/i18n/RichText';
import copy from '@locale-content/pages/passport.json';
import styles from './styles.module.css';

const stamps = [
  ['DE', 'Berlin', 2019], ['FR', 'Paris', 2019], ['IS', 'Reykjavík', 2020],
  ['CA', 'Montréal', 2021], ['US', 'Chicago', 2022], ['JP', 'Tokyo', 2023],
  ['ES', 'Madrid', 2024], ['PT', 'Lisboa', 2025],
];
const tickets = [[copy.train, 38], [copy.bus, 19], [copy.plane, 11]];

function Cover() {
  return (
    <div className={styles.cover}>
      <span>Dawarich</span>
      <img src="/img/passport/emblem.svg" width="180" height="180" alt="" />
      <strong>{copy.title}</strong>
      <span>2019 — 2025</span>
    </div>
  );
}

function Atlas() {
  return (
    <div className={styles.paper}>
      <h2>2019 — 2025</h2>
      <img src="/img/passport/atlas.svg" alt="" width="360" height="148" />
      <strong className={styles.distance}>87 410 km</strong>
      <dl className={styles.fields}>
        {[[copy.countries, stamps.length], [copy.cities, 54], [copy.years, 7]].map(([label, count]) => (
          <div key={label}><dt>{label}</dt><dd>{count}</dd></div>
        ))}
      </dl>
    </div>
  );
}

function Stamps() {
  return (
    <div className={styles.paper}>
      <h2>{copy.stamps}</h2>
      <ul className={styles.stamps}>
        {stamps.map(([code, city, year]) => (
          <li key={code}><small>{code} · {year}</small>{city}</li>
        ))}
      </ul>
    </div>
  );
}

function Tickets() {
  return (
    <div className={styles.paper}>
      <h2>{copy.tickets} · 2025</h2>
      <ol className={styles.tickets}>
        {tickets.map(([mode, percentage]) => (
          <li key={mode}>
            <span>{mode}<small>{copy.time}</small></span>
            <strong>{percentage}%</strong>
          </li>
        ))}
      </ol>
    </div>
  );
}

const pages = [Cover, Atlas, Stamps, Tickets];

function Sample() {
  const [index, setIndex] = useState(0);
  const start = useRef(null);
  const Page = pages[index];
  const last = index === pages.length - 1;
  const previous = () => setIndex(i => Math.max(0, i - 1));
  const next = () => setIndex(i => Math.min(pages.length - 1, i + 1));
  const action = last ? copy.restart : index === 0 ? copy.open : copy.next;

  function swipe(event) {
    if (!start.current) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.current.clientX;
    const dy = touch.clientY - start.current.clientY;
    start.current = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy))) (dx > 0 ? previous : next)();
  }

  return (
    <section className={styles.demo} aria-label={copy.demo} tabIndex={0}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft') previous();
        if (event.key === 'ArrowRight') next();
      }}
      onTouchStart={event => { start.current = event.touches.length === 1 ? event.touches[0] : null; }}
      onTouchEnd={swipe}>
      <div className={styles.book} aria-live="polite" aria-atomic="true">
        <Page key={index} />
      </div>
      <div className={styles.controls}>
        <button type="button" disabled={!index} aria-label={copy.previous} onClick={previous}>←</button>
        <button type="button" onClick={last ? () => setIndex(0) : next}>
          {action} <span aria-hidden="true">{last ? '↺' : '→'}</span>
        </button>
      </div>
      <small>{copy.demo} · {index + 1} / {pages.length}</small>
    </section>
  );
}

export default function Passport() {
  return (
    <Layout title={copy.title} description={copy.intro}>
      <main className={styles.desk}>
        <div className={styles.pitch}>
          <div className={styles.issuer}>Dawarich · {copy.title}</div>
          <h1>{copy.heading}</h1>
          <p>{copy.intro}</p>
          <a className={styles.cta} href="https://my.dawarich.app/users/sign_up?utm_source=site&utm_medium=pitch-hero&utm_campaign=passport">
            {copy.cta}
          </a>
          <SmartLink className={styles.guide} href="/docs/getting-started/import-existing-data#import-your-google-timeline">{copy.guide}</SmartLink>
          <p className={styles.privacy}>{copy.privacy}</p>
        </div>
        <Sample />
      </main>
    </Layout>
  );
}
