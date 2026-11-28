interface LabelProps {
  children: React.ReactNode;
  htmlFor?: string;
  className?: string;
}

export function FieldLabel({ children, htmlFor, className = 'mb-1' }: LabelProps) {
  return (
    <label htmlFor={htmlFor} className={`text-muted-foreground block text-xs ${className}`}>
      {children}
    </label>
  );
}

export function GroupLabel({ children }: Pick<LabelProps, 'children'>) {
  return <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">{children}</p>;
}
