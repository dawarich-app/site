import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@docusaurus/BrowserOnly', () => ({ default: ({ fallback }) => fallback ?? null }));
vi.mock('@site/src/utils/demoPosterRoute', () => ({ fetchDemoRoutePoints: () => new Promise(() => {}) }));
vi.mock('@site/src/components/RelatedTools', () => ({ default: () => null }));

import RouteVideoMaker from './route-video-maker';

describe('Route Video Maker export instructions', () => {
  it('explains phone export above the studio and in the FAQ', () => {
    render(<RouteVideoMaker />);
    const guide = screen.getByText('Making a travel recap from Google Maps? Export your Timeline').closest('details');
    expect(guide).toHaveTextContent("Settings app (not Google Maps)");
    expect(guide).toHaveTextContent('Location & Privacy');
    expect(guide).toHaveTextContent('Save to Files');
    expect(guide).toHaveTextContent('100 MB');
    expect(guide).toHaveTextContent('places you want to keep private');
    const faq = screen.getByText('Can I make a video from my Google Maps Timeline?').closest('details');
    expect(faq).toHaveTextContent("Settings app (not Google Maps)");
    expect(faq).toHaveTextContent('Location & Privacy');
    expect(faq).not.toHaveTextContent('Personal content');
    const schema = [...document.querySelectorAll('script[type="application/ld+json"]')]
      .map(node => JSON.parse(node.textContent)).find(x => x['@type'] === 'FAQPage');
    const answer = schema.mainEntity.find(x => x.name === 'Can I make a video from my Google Maps Timeline?').acceptedAnswer.text;
    expect(answer).toContain('Location & Privacy');
    expect(answer).toContain('100 MB');
  });
});
