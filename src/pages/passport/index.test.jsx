import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Passport from './index';
import copy from '@locale-content/pages/passport.json';

describe('Passport preview', () => {
  it('lets visitors read the sample without an account and restart from the last page', () => {
    render(<Passport />);
    const demo = screen.getByRole('region', {name: copy.demo});
    const button = name => screen.getByRole('button', {name});
    expect(button(copy.previous)).toBeDisabled();
    fireEvent.click(button(copy.open));
    expect(demo).toHaveTextContent(copy.countries);
    fireEvent.keyDown(demo, {key: 'ArrowRight'});
    expect(demo).toHaveTextContent('Berlin');
    fireEvent.touchStart(demo, {touches: [{clientX: 230, clientY: 200}]});
    fireEvent.touchEnd(demo, {changedTouches: [{clientX: 60, clientY: 205}]});
    expect(demo).toHaveTextContent(copy.train);
    fireEvent.click(button(copy.restart));
    expect(button(copy.open)).toBeVisible();
    expect(screen.getByRole('link', {name: copy.cta})).toHaveAttribute('href', expect.stringContaining('/users/sign_up'));
  });
});
