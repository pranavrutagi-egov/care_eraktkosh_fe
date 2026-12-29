import { FC } from "react";
import { useTranslation } from "react-i18next";

import { cleanText } from "@/lib/bloodStock";
import { I18N_NAMESPACE } from "@/lib/constants";
import { NameAndAddress, TypeBadges } from "@/components/BloodBankInfo";
import Contact from "@/components/Contact";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
    ownership: cleanText(c.hospitalType),
    district: districtNames.get(String(c.distId)) ?? "",
  }));

  return (
    <div className="@container">
      <div className="hidden @4xl:block">
        <Table className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="px-4">
                {t("eraktkosh_blood_centre")}
              </TableHead>
              <TableHead className="w-38 px-4">{t("eraktkosh_type")}</TableHead>
              <TableHead className="w-32 px-4">
                {t("eraktkosh_ownership")}
              </TableHead>
              <TableHead className="w-44 px-4 @7xl:w-1/6">
                {t("eraktkosh_district")}
              </TableHead>
              <TableHead className="w-64 px-4 @5xl:w-76 @7xl:w-1/4">
                {t("eraktkosh_contact")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.key}>
                <TableCell className="px-4 py-3">
                  <NameAndAddress name={r.name} address={r.address} />
                </TableCell>
                <TableCell className="px-4 py-3">
                  <TypeBadges type={r.type} />
                </TableCell>
                <TableCell className="px-4 py-3">
                  <TypeBadges ownership={r.ownership} />
                </TableCell>
                <TableCell className="px-4 py-3 whitespace-normal">
                  {r.district || "-"}
                </TableCell>
                <TableCell className="px-4 py-3">
                  <Contact phone={r.phone} email={r.email} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="flex flex-col gap-3 @4xl:hidden">
        {rows.map((r) => (
          <li
            key={r.key}
            className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-sm shadow-xs"
          >
            <NameAndAddress name={r.name} address={r.address} />
            <div className="flex flex-wrap gap-1">
              <TypeBadges type={r.type} ownership={r.ownership} />
            </div>
            {r.district && (
              <span className="text-xs text-muted-foreground">
                {t("eraktkosh_district")}: {r.district}
              </span>
            )}
            <Contact phone={r.phone} email={r.email} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BloodCentreTable;
