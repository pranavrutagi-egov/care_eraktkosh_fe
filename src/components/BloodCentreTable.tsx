import { FC } from "react";
import { useTranslation } from "react-i18next";

import { cleanText } from "@/lib/bloodStock";
import { I18N_NAMESPACE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import Contact from "@/components/Contact";
import { triggerFocus } from "@/components/ui/field-trigger-styles";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TooltipComponent } from "@/components/ui/tooltip";
import type { EraktkoshBloodCentre } from "@/types/eraktkosh";

type BloodCentreTableProps = {
  centres: EraktkoshBloodCentre[];
  /** distId -> district name, from the master. */
  districtNames: Map<string, string>;
};

const BloodCentreTable: FC<BloodCentreTableProps> = ({
  centres,
  districtNames,
}) => {
  const { t } = useTranslation(I18N_NAMESPACE);

  const rows = centres.map((c) => ({
    key: c.hospitalCode,
    name: cleanText(c.name) || "-",
    address: cleanText(c.address),
    phone: cleanText(c.phone),
    email: cleanText(c.email),
    type: [cleanText(c.type), cleanText(c.hospitalType)]
      .filter(Boolean)
      .join(" · "),
    district: districtNames.get(String(c.distId)) ?? "",
  }));

  return (
    <div className="@container">
      <div className="hidden @3xl:block">
        <Table className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead>{t("eraktkosh_blood_centre")}</TableHead>
              <TableHead className="w-40 @7xl:w-1/6">
                {t("eraktkosh_district")}
              </TableHead>
              <TableHead>{t("eraktkosh_address")}</TableHead>
              <TableHead className="w-68 @7xl:w-1/5">
                {t("eraktkosh_contact")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.key}>
                <TableCell className="wrap-break-word whitespace-normal">
                  <div className="font-medium">{r.name}</div>
                  <div className="text-muted-foreground">{r.type}</div>
                </TableCell>
                <TableCell className="whitespace-normal">
                  {r.district || "-"}
                </TableCell>
                <TableCell className="wrap-break-word whitespace-normal text-muted-foreground">
                  {r.address ? (
                    <TooltipComponent content={r.address}>
                      <p
                        tabIndex={0}
                        className={cn(triggerFocus, "line-clamp-3")}
                      >
                        {r.address}
                      </p>
                    </TooltipComponent>
                  ) : (
                    "-"
                  )}
                </TableCell>
                <TableCell>
                  <Contact phone={r.phone} email={r.email} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="flex flex-col gap-3 @3xl:hidden">
        {rows.map((r) => (
          <li
            key={r.key}
            className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-sm shadow-xs"
          >
            <div>
              <div className="font-medium">{r.name}</div>
              <div className="text-muted-foreground">{r.type}</div>
            </div>
            {r.district && (
              <span className="text-xs text-muted-foreground">
                {t("eraktkosh_district")}: {r.district}
              </span>
            )}
            {r.address && (
              <p className="line-clamp-2 text-muted-foreground">{r.address}</p>
            )}
            <Contact phone={r.phone} email={r.email} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BloodCentreTable;
