import { FC } from "react";

import { splitPhones } from "@/lib/bloodStock";
import { cn } from "@/lib/utils";
import { triggerFocus } from "@/components/ui/field-trigger-styles";
import { TooltipComponent } from "@/components/ui/tooltip";

const linkClass = "hover:underline";
const EMAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

const Contact: FC<{ phone: string; email: string }> = ({ phone, email }) => {
  const numbers = splitPhones(phone);
  if (!numbers.length && !email)
    return <span className="text-muted-foreground">-</span>;
  return (
    <div className="flex flex-col">
      {numbers.map((n) => (
        <a
          key={n}
          href={`tel:${n.replace(/[^\d+]/g, "")}`}
          className={linkClass}
        >
          {n}
        </a>
      ))}
      {email &&
        // Upstream emails are free text; only well-formed ones become links.
        (EMAIL.test(email) ? (
          <TooltipComponent content={email}>
            <a
              href={`mailto:${email}`}
              className={cn(
                linkClass,
                "max-w-56 truncate text-xs text-muted-foreground hover:text-foreground",
              )}
            >
              {email}
            </a>
          </TooltipComponent>
        ) : (
          <TooltipComponent content={email}>
            <span
              tabIndex={0}
              className={cn(
                triggerFocus,
                "max-w-56 truncate text-xs text-muted-foreground",
              )}
            >
              {email}
            </span>
          </TooltipComponent>
        ))}
    </div>
  );
};

export default Contact;
