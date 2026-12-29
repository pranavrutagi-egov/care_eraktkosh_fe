import { FC } from "react";
import { useTranslation } from "react-i18next";
import { MailIcon, PhoneOutgoingIcon } from "lucide-react";

import { splitPhones } from "@/lib/bloodStock";
import { cn } from "@/lib/utils";
import { triggerFocus } from "@/components/ui/field-trigger-styles";
import { TooltipComponent } from "@/components/ui/tooltip";

/** Same classes as core's ContactLink (Common/ContactLink.tsx). */
const linkClass = "text-primary hover:underline flex items-center gap-1";
const iconClass = "size-3.5 shrink-0";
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
          <PhoneOutgoingIcon aria-hidden="true" className={iconClass} />
          {n}
        </a>
      ))}
      {email && (
        // Upstream emails are free text; only well-formed ones become links.
        <TooltipComponent content={email}>
          {EMAIL.test(email) ? (
            <a
              href={`mailto:${email}`}
              className={cn(linkClass, "max-w-56")}
              aria-label={tCore("contact_link_email", { email })}
            >
              <MailIcon aria-hidden="true" className={iconClass} />
              <span className="truncate">{email}</span>
            </a>
          ) : (
            <span
              tabIndex={0}
              className={cn(triggerFocus, "max-w-56 truncate")}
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
