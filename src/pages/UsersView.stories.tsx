import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { createMemoryRouter, RouterProvider } from 'react-router';

import type { User } from '../types';
import { UsersView, usersLoader } from './UsersView';

function UsersViewHarness({ loader }: { loader?: () => User[] | Promise<User[]> }) {
  const router = createMemoryRouter(
    [
      { path: '/users', Component: UsersView, loader: loader ?? usersLoader },
      { path: '/user-form', Component: () => null },
      { path: '/edit-user/:id', Component: () => null },
    ],
    { initialEntries: ['/users'] }
  );
  return <RouterProvider router={router} />;
}

const meta: Meta<typeof UsersViewHarness> = {
  component: UsersViewHarness,
  title: 'Pages/UsersView',
};

export default meta;
type Story = StoryObj<typeof UsersViewHarness>;

// Renders against the app's real in-memory data (src/data/repository.ts),
// same seed data the app runs against in the browser.
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByText('Angel Rolfson-Kulas')).toBeInTheDocument());
  },
};

export const Empty: Story = {
  args: { loader: () => [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByText('New user')).toBeInTheDocument());
    expect(canvas.queryByText('Angel Rolfson-Kulas')).not.toBeInTheDocument();
  },
};

export const OpensDeleteConfirmation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByText('Angel Rolfson-Kulas')).toBeInTheDocument());

    const row = canvas.getByText('Angel Rolfson-Kulas').closest('tr')!;
    await userEvent.click(within(row).getByRole('button'));

    // MUI's Popover/Menu and Dialog render through a portal to
    // document.body, outside canvasElement - query the whole document.
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());
    expect(screen.getByText(/DELETE operation/i)).toBeInTheDocument();
  },
};
