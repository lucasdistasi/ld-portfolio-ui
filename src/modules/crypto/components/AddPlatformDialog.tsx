import { useState, type SubmitEvent } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/shared/shadcn/components/ui/dialog';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Input } from '@/shared/shadcn/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';

export type PlatformType = 'CEX' | 'DEX' | 'HOT WALLET' | 'COLD WALLET';

export interface NewPlatform {
  name: string;
  type: PlatformType;
}

interface Props {
  open: boolean;
  onClose: () => void;
  onAdd: (platform: NewPlatform) => void;
}

export function AddPlatformDialog({ open, onClose, onAdd }: Props) {
  const [name, setName] = useState('');
  const [type, setType] = useState<PlatformType | ''>('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [typeError, setTypeError] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setType('');
    setNameError(null);
    setTypeError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    let isValid = true;

    if (name.trim().length === 0) {
      setNameError('Name cannot be blank.');
      isValid = false;
    } else if (name.length < 1) {
      setNameError('Name is required.');
      isValid = false;
    } else if (name.length > 64) {
      setNameError('Name must be 64 characters or fewer.');
      isValid = false;
    } else if (!/^[A-Za-z0-9 ]+$/.test(name)) {
      setNameError('Use letters, numbers, and spaces only.');
      isValid = false;
    } else {
      setNameError(null);
    }

    if (!type) {
      setTypeError('Select a platform type.');
      isValid = false;
    } else {
      setTypeError(null);
    }

    if (!isValid || !type) return;

    onAdd({ name, type });
    handleClose();
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Platform</DialogTitle>
        </DialogHeader>

        <form className="space-y-4 px-6 py-4" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-1">
            <label htmlFor="platform-name" className="text-muted-foreground text-xs">
              Name
            </label>
            <Input
              id="platform-name"
              autoComplete="off"
              maxLength={64}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setNameError(null);
              }}
              aria-invalid={!!nameError}
              className={`bg-background border-border ${nameError ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
            />
            {nameError && <p className="mt-1 text-xs text-red-400">{nameError}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="platform-type" className="text-muted-foreground text-xs">
              Type
            </label>
            <Select
              value={type}
              onValueChange={(value) => {
                setType(value as PlatformType);
                setTypeError(null);
              }}
            >
              <SelectTrigger
                id="platform-type"
                className={`bg-background border-border w-full ${typeError ? 'border-red-500 focus-visible:ring-red-500' : ''}`}
                aria-invalid={!!typeError}
              >
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CEX">CEX</SelectItem>
                <SelectItem value="DEX">DEX</SelectItem>
                <SelectItem value="HOT WALLET">HOT WALLET</SelectItem>
                <SelectItem value="COLD WALLET">COLD WALLET</SelectItem>
              </SelectContent>
            </Select>
            {typeError && <p className="mt-1 text-xs text-red-400">{typeError}</p>}
          </div>

          <DialogFooter className="gap-2 p-0">
            <Button
              type="button"
              variant="ghost"
              className="text-muted-foreground hover:bg-accent"
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700">
              Add Platform
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
