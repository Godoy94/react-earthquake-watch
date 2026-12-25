interface StateBannerProps {
  variant: "loading" | "error" | "empty";
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateBanner({
  variant,
  title,
  description,
  actionLabel,
  onAction,
}: StateBannerProps) {
  const role = variant === "error" ? "alert" : "status";

  return (
    <section className={`state-banner state-${variant}`} role={role}>
      {variant === "loading" && <div className="spinner" aria-hidden="true" />}
      <h2>{title}</h2>
      <p>{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="state-action-btn" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </section>
  );
}
