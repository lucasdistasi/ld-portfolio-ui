import { createElement, type ComponentProps } from 'react';

type RechartsModule = typeof import('recharts');

export function disableRechartsAnimations(recharts: RechartsModule) {
  const Area = (props: ComponentProps<typeof recharts.Area>) =>
    createElement(recharts.Area, { ...props, isAnimationActive: false });
  const Pie = (props: ComponentProps<typeof recharts.Pie>) =>
    createElement(recharts.Pie, { ...props, isAnimationActive: false });

  return { ...recharts, Area, Pie };
}
