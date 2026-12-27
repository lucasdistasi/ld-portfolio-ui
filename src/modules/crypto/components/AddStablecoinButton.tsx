import { Button } from '@/shared/shadcn/components/ui/button';
import { CRYPTO_IMAGES } from '../constants/cryptoImages';

export function AddStablecoinButton({ onClick }: { onClick: () => void }) {
  return (
    <Button className="bg-[#26A17B] text-white hover:bg-[#218F6B]" onClick={onClick}>
      <img
        src={CRYPTO_IMAGES.tether}
        alt=""
        aria-hidden="true"
        className="size-5 rounded-full object-contain"
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = '/crypto-placeholder.svg';
        }}
      />
      Add Stablecoin
    </Button>
  );
}
