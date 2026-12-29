import { FC } from "react";
import { useTranslation } from "react-i18next";
import { ShieldAlertIcon } from "lucide-react";

import { I18N_NAMESPACE } from "@/lib/constants";
import { EmptyState } from "@/components/ui/empty-state";

const EraktkoshNoAccess: FC = () => {
  const { t } = useTranslation(I18N_NAMESPACE);

  return (
    <EmptyState
      className="rounded-xl border border-dashed bg-card"
      icon={<ShieldAlertIcon className="size-6 text-muted-foreground" />}
      title={t("eraktkosh_no_access")}
      description={t("eraktkosh_no_access_hint")}
    />
  );
};

export default EraktkoshNoAccess;
