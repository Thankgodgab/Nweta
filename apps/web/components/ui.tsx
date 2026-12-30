import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
} from "react";
import { useId } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "destructive" | "text";

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      className={`nw-button nw-button--${variant} ${className}`.trim()}
      type={type}
      {...props}
    />
  );
}

export function Input({
  label,
  error,
  helperText,
  id,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
  helperText?: string;
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;

  return (
    <div className="nw-input-field">
      {label && <label className="nw-input-label" htmlFor={inputId}>{label}</label>}
      <input
        aria-describedby={error || helperText ? messageId : undefined}
        aria-invalid={Boolean(error)}
        className={`nw-input ${className}`.trim()}
        id={inputId}
        {...props}
      />
      {(error || helperText) && (
        <span className={`nw-input-message${error ? " nw-input-message--error" : ""}`} id={messageId}>
          {error ?? helperText}
        </span>
      )}
    </div>
  );
}

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`nw-card ${className}`.trim()} {...props} />;
}

type BadgeTone = "default" | "selected" | "success" | "quote" | "featured" | "dispute";

export function Badge({
  tone = "default",
  className = "",
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: BadgeTone }) {
  return <span className={`nw-badge nw-badge--${tone} ${className}`.trim()} {...props} />;
}

export function EmptyState({
  title,
  description,
  action,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <section className={`nw-state nw-empty-state ${className}`.trim()} {...props}>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action}
    </section>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "Please try again.",
  onRetry,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <section className={`nw-state nw-error-state ${className}`.trim()} role="alert" {...props}>
      <h2>{title}</h2>
      <p>{description}</p>
      {onRetry && <Button variant="outline" onClick={onRetry}>Try again</Button>}
    </section>
  );
}

export function LoadingSkeleton({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-label="Loading"
      className={`nw-skeleton ${className}`.trim()}
      role="status"
      {...props}
    />
  );
}
