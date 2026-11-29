import { expect } from 'storybook/test';
import preview from '../../.storybook/preview';
import Mark from './Mark.astro';

const meta = preview.meta({
  title: 'Components/Mark',
  component: Mark,
});

export const Yes = meta.story({
  args: { value: 'YES', label: 'Legal', size: 40 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Legal' })).toBeVisible();
  },
});

export const No = meta.story({
  args: { value: 'NO', label: 'Not legal', size: 40 },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Not legal' })).toBeVisible();
  },
});

export const FutureDate = meta.story({
  args: { value: '2027-07-01', label: 'Legal from July 1, 2027', size: 40 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("'27")).toBeVisible();
  },
});
