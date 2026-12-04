interface PageHeaderProps {
  title: string;
  description?: string;
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header className="mb-10 max-w-2xl">
      <h1 className="text-foreground text-3xl font-bold tracking-tight md:text-4xl">
        {title}
      </h1>
      {description != null && (
        <p className="text-muted-foreground mt-3 text-base leading-relaxed">
          {description}
        </p>
      )}
    </header>
  );
}
