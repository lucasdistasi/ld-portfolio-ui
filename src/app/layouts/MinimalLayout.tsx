import { Outlet } from 'react-router-dom';

export function MinimalLayout() {
  return (
    <div className="h-screen overflow-hidden bg-background text-foreground flex flex-col">
      <Outlet />
    </div>
  );
}
