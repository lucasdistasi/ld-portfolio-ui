import { useLocation } from 'react-router-dom';

export function useBackToState(label: string) {
  const location = useLocation();
  return {
    backTo: {
      to: `${location.pathname}${location.search}${location.hash}`,
      label,
    },
  };
}
