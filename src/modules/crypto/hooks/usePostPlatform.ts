import { useMutation } from '@tanstack/react-query';
import { postPlatform } from '../api/postPlatform.ts';

export function usePostPlatform() {
  return useMutation({ mutationFn: postPlatform });
}
