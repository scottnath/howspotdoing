import { expect } from 'storybook/test';
import preview from '../../.storybook/preview';
import Badge from './Badge.astro';

const meta = preview.meta({
  title: 'Components/Badge',
  component: Badge,
});

export const FullyLegal = meta.story({
  args: { score: 100, size: 72 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: '100% legal' })).toBeVisible();
  },
});

export const Recreational = meta.story({
  args: { score: 90, size: 72 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: '90% legal' })).toBeVisible();
  },
});

export const Illegal = meta.story({
  args: { score: 0, size: 72 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: '0% legal' })).toBeVisible();
  },
});
