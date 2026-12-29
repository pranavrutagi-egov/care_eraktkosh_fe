import { FC } from "react";
import { useTranslation } from "react-i18next";

import { cleanText } from "@/lib/bloodStock";
import { I18N_NAMESPACE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import Contact from "@/components/Contact";
import { Badge } from "@/components/ui/badge";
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
    type: cleanText(c.type),
    hospitalType: cleanText(c.hospitalType),
    district: districtNames.get(String(c.distId)) ?? "",
  }));
  type Row = (typeof rows)[number];

  const TypeBadges = ({ r }: { r: Row }) =>
    (r.type || r.hospitalType) && (
      <div className="flex flex-wrap gap-1">
        {r.type && (
          <Badge variant={r.type === "Blood Bank" ? "primary" : "secondary"}>
            {r.type}
          </Badge>
        )}
        {r.hospitalType && <Badge variant="outline">{r.hospitalType}</Badge>}
      </div>
    );

  return (
    <div className="@container">
      <div className="hidden @3xl:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[28%]">
                {t("eraktkosh_blood_centre")}
              </TableHead>
              <TableHead className="w-[14%]">
                {t("eraktkosh_district")}
              </TableHead>
              <TableHead className="w-[36%]">
                {t("eraktkosh_address")}
              </TableHead>
              <TableHead className="w-[22%]">
                {t("eraktkosh_contact")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.key}>
                <TableCell className="whitespace-normal">
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold">{r.name}</span>
                    <TypeBadges r={r} />
                  </div>
                </TableCell>
                <TableCell>
                  {r.district || (
                    <span className="text-muted-foreground">-</span>
                  )}
                </TableCell>
                <TableCell className="whitespace-normal">
                  {r.address ? (
                    <TooltipComponent content={r.address}>
                      <p
                        tabIndex={0}
                        className={cn(
                          triggerFocus,
                          "line-clamp-2 text-sm text-muted-foreground",
                        )}
                      >
                        {r.address}
                      </p>
                    </TooltipComponent>
                  ) : (
                    <span className="text-muted-foreground">-</span>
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
      <ul className="flex flex-col gap-2 @3xl:hidden">
        {rows.map((r) => (
          <li
            key={r.key}
            className="flex flex-col gap-2 rounded-md border bg-card p-3"
          >
            <div className="flex flex-col gap-1">
              <span className="font-semibold">{r.name}</span>
              <TypeBadges r={r} />
            </div>
            {r.district && (
              <span className="text-xs text-muted-foreground">
                {t("eraktkosh_district")}: {r.district}
              </span>
            )}
            {r.address && (
              <p className="line-clamp-2 text-sm text-muted-foreground">
                {r.address}
              </p>
            )}
            <Contact phone={r.phone} email={r.email} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BloodCentreTable;
