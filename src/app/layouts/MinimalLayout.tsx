import { Outlet } from 'react-router-dom';

export function MinimalLayout() {
  return (
    <div className="bg-background text-foreground flex h-screen flex-col overflow-hidden">
      <Outlet />
    </div>
  );
}
