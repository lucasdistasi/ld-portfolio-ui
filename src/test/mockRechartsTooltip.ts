import { createElement, type ComponentType, type ReactElement } from 'react';
import { disableRechartsAnimations } from './disableRechartsAnimations';

export const tooltipState = {
  active: true,
  payload: [] as unknown[],
  label: undefined as string | undefined,
};

type ImportOriginal = () => Promise<typeof import('recharts')>;

export async function createRechartsTooltipMock(importOriginal: ImportOriginal) {
  const recharts = await importOriginal();

  return {
    ...disableRechartsAnimations(recharts),
    Tooltip: ({ content }: { content: ReactElement<Record<string, unknown>> }) => {
      const TooltipContent = content.type as ComponentType<Record<string, unknown>>;
      return createElement(TooltipContent, {
        ...content.props,
        active: tooltipState.active,
        payload: tooltipState.payload,
        ...(tooltipState.label === undefined ? {} : { label: tooltipState.label }),
      });
    },
  };
}
