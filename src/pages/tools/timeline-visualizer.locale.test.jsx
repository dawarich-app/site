import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import content from '@locale-content/tools/timeline-visualizer.json';
vi.mock('@site/src/components/RelatedTools', () => ({ default: () => null }));
vi.mock('@site/src/components/FileUploader', () => ({ default: () => null }));
vi.mock('@site/src/components/PosterStudio/PosterStudioEditor', () => ({ default: () => null }));
vi.mock('@site/src/utils/demoPosterRoute', () => ({ fetchDemoRoutePoints: () => new Promise(() => {}) }));
vi.mock('@docusaurus/BrowserOnly', () => ({ default: ({ fallback }) => fallback ?? null }));

import Subject from './timeline-visualizer';

describe('timeline-visualizer locale content', () => {
  it('renders the English content label', () => {
    render(<Subject  />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(content.h1);
    expect(document.querySelector('link[rel="canonical"]')).toBeNull();
    expect(screen.getByRole('link', { name: 'Make a travel recap video' })).toHaveAttribute('href', '/tools/route-video-maker/');
    expect(screen.getByText(content.travelRecap.body)).toBeInTheDocument();
    expect(screen.getByText(content.exportData.methods[0].steps[0])).toBeInTheDocument();
    expect(screen.getByText(content.exportData.methods[1].steps[0])).toBeInTheDocument();
    expect(screen.getByText(content.exportData.methods[2].steps[0])).toBeInTheDocument();

  });
});
