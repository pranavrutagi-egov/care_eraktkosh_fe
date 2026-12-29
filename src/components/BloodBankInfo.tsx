import { FC } from "react";
import { useTranslation } from "react-i18next";

import { I18N_NAMESPACE, STORAGE_UNIT_TYPE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { triggerFocus } from "@/components/ui/field-trigger-styles";
import { TooltipComponent } from "@/components/ui/tooltip";

export const NameAndAddress: FC<{ name: string; address: string }> = ({
  name,
  address,
}) => (
  <div className="wrap-break-word whitespace-normal">
    <div className="font-medium">{name}</div>
    {address && (
      <TooltipComponent content={address}>
        <p
          tabIndex={0}
          className={cn(triggerFocus, "line-clamp-2 text-muted-foreground")}
        >
          {address}
        </p>
      </TooltipComponent>
    )}
  </div>
);

export const TypeBadges: FC<{ type?: string; ownership?: string }> = ({
  type,
  ownership,
}) => {
  const { t } = useTranslation(I18N_NAMESPACE);
  if (!type && !ownership) return "-";
  return (
    <>
      {type && (
        <Badge variant="secondary">
          {type.toUpperCase() === STORAGE_UNIT_TYPE
            ? t("eraktkosh_blood_storage_unit")
            : type}
        </Badge>
      )}
      {ownership && <Badge variant="secondary">{ownership}</Badge>}
    </>
  );
};
