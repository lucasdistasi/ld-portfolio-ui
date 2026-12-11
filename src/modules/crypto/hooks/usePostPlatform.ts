import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postPlatform } from '../api/postPlatform.ts';

export function usePostPlatform() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postPlatform,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['getPlatforms'] });
      void queryClient.invalidateQueries({ queryKey: ['getPlatformsBalanceInsights'] });
    },
  });
}
