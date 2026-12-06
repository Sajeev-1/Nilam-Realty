import { MessageCircle } from "lucide-react";
import { COMPANY } from "@/lib/constants";
import { Button } from "@/components/ui/Button";

type WhatsAppButtonProps = {
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "whatsapp" | "outline";
  className?: string;
  message?: string;
};

export function WhatsAppButton({
  label = "WhatsApp Us",
  size = "md",
  variant = "whatsapp",
  className,
  message,
}: WhatsAppButtonProps) {
  const href = message
    ? `${COMPANY.whatsappHref}?text=${encodeURIComponent(message)}`
    : COMPANY.whatsappHref;

  return (
    <Button
      href={href}
      external
      variant={variant}
      size={size}
      className={className}
      aria-label={`${label} on WhatsApp — opens in a new tab`}
    >
      <MessageCircle aria-hidden />
      {label}
    </Button>
  );
}
