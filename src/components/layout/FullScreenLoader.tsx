import { ReloadIcon } from '@radix-ui/react-icons';

export function FullScreenLoader() {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <ReloadIcon className="h-12 w-12 animate-spin text-primary" />
    </div>
  );
}
