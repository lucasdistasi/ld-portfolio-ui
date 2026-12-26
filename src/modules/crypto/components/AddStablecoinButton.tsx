import { Button } from '@/shared/shadcn/components/ui/button';
import { STABLECOIN_OPTIONS } from './addTransactionDialog.options';

const TETHER_IMAGE_URL =
  STABLECOIN_OPTIONS.find(({ value }) => value === 'usdt')?.imageUrl ?? '/crypto-placeholder.svg';

export function AddStablecoinButton({ onClick }: { onClick: () => void }) {
  return (
    <Button className="bg-[#26A17B] text-white hover:bg-[#218F6B]" onClick={onClick}>
      <img
        src={TETHER_IMAGE_URL}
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
