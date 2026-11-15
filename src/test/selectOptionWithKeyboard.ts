import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

export async function selectOptionWithKeyboard(
  user: ReturnType<typeof userEvent.setup>,
  label: string,
  option: string,
) {
  const combobox = screen.getByRole('combobox', { name: label });
  combobox.focus();
  await user.keyboard('{ArrowDown}');
  await user.keyboard(option);
  await user.keyboard('{Enter}');
}
