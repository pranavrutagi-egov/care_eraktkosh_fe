import { FC } from "react";
import { useTranslation } from "react-i18next";

import { splitPhones } from "@/lib/bloodStock";
import { cn } from "@/lib/utils";
import { triggerFocus } from "@/components/ui/field-trigger-styles";
import { TooltipComponent } from "@/components/ui/tooltip";

const linkClass = "text-foreground underline-offset-4 hover:underline";
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

const Contact: FC<{ phone: string; email: string }> = ({ phone, email }) => {
  const { t: tCore } = useTranslation();
  const numbers = splitPhones(phone);
  if (!numbers.length && !email) return "-";
  return (
    <div className="flex flex-col items-start">
      {numbers.map((n) => (
        <a
          key={n}
          href={`tel:${n.replace(/[^\d+]/g, "")}`}
          className={linkClass}
          aria-label={tCore("contact_link_call", { number: n })}
        >
          {n}
        </a>
      ))}
      {email && (
        // Upstream emails are free text; only well-formed ones become links.
        <TooltipComponent content={email}>
          {EMAIL.test(email) ? (
            <a
              href={`mailto:${email}`}
              className={cn(linkClass, "max-w-full truncate")}
              aria-label={tCore("contact_link_email", { email })}
            >
              {email}
            </a>
          ) : (
            <span
              tabIndex={0}
              className={cn(triggerFocus, "max-w-full truncate")}
            >
              {email}
            </span>
          )}
        </TooltipComponent>
      )}
    </div>
  );
};

export default Contact;
