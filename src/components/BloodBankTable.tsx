import { FC } from "react";
import { useTranslation } from "react-i18next";

import {
  BLOOD_GROUPS,
  cleanText,
  findComponent,
  parseComponentStock,
  parseContact,
  parseEntryDate,
} from "@/lib/bloodStock";
import { I18N_NAMESPACE, STALE_ENTRY_DAYS } from "@/lib/constants";
import { cn, formatDateTime } from "@/lib/utils";
import { NameAndAddress, TypeBadges } from "@/components/BloodBankInfo";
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
import type { EraktkoshBloodAvailability } from "@/types/eraktkosh";

type BloodBankTableProps = {
  banks: EraktkoshBloodAvailability[];
  componentName: string;
};

const DAY_MS = 24 * 60 * 60 * 1_000;

const StockChips: FC<{ stock: ReturnType<typeof parseComponentStock> }> = ({
  stock,
}) => {
  const { t } = useTranslation(I18N_NAMESPACE);
  if (!Object.keys(stock).length) return "-";
  const shown = BLOOD_GROUPS.filter(
    (group) => stock[group] && stock[group].qty !== 0,
  );
  if (!shown.length)
    return (
      <span className="text-muted-foreground">
        {t("eraktkosh_not_available")}
      </span>
    );
  return (
    <div className="grid w-max grid-cols-3 gap-1 @4xl:grid-cols-2 @6xl:grid-cols-3">
      {shown.map((group) => {
        const { qty, raw } = stock[group]!;
        const chip = (
          <Badge
            variant={qty === null ? "amber" : "green"}
            className="w-15 px-1 tabular-nums"
          >
            {group} {qty ?? "?"}
          </Badge>
        );
        if (qty !== null) return <span key={group}>{chip}</span>;
        const reported = t("eraktkosh_reported_value", { value: raw });
        return (
          <TooltipComponent key={group} content={reported}>
            <button
              type="button"
              aria-label={`${group} ?, ${reported}`}
              className={cn(triggerFocus, "rounded-sm")}
            >
              {chip}
            </button>
          </TooltipComponent>
        );
      })}
    </div>
  );
};

const BloodBankTable: FC<BloodBankTableProps> = ({ banks, componentName }) => {
  const { t } = useTranslation(I18N_NAMESPACE);

  const rows = banks.map((bank) => {
    const entryDate = parseEntryDate(bank.entrydate);
    return {
      bank,
      stock: parseComponentStock(findComponent(bank.components, componentName)),
      contact: parseContact(bank.hospitalcontact),
      entryDate,
      // A live bank (offline "0") may still carry an old entry date.
      isStale:
        bank.offline !== "0" &&
        !!entryDate &&
        Date.now() - entryDate.getTime() > STALE_ENTRY_DAYS * DAY_MS,
      type: cleanText(bank.type),
      ownership: cleanText(bank.hospitalType),
      name: cleanText(bank.hospitalname) || "-",
      address: cleanText(bank.hospitaladd),
    };
  });

  type Row = (typeof rows)[number];

  /** Portal: offline "0" is live, so show a pill instead of the date. */
  const LastUpdated = ({ r }: { r: Row }) =>
    r.bank.offline === "0" ? (
      <Badge variant="success">{t("eraktkosh_live")}</Badge>
    ) : (
      <span>{formatDateTime(r.entryDate)}</span>
    );

  const StaleBadge = ({ r }: { r: Row }) =>
    r.isStale && (
      <Badge variant="warning">
        {t("eraktkosh_stale_entry", { count: STALE_ENTRY_DAYS })}
      </Badge>
    );

  return (
    <div className="@container">
      <div className="hidden @4xl:block">
        <Table className="min-w-240 table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead className="pr-2 pl-4 @6xl:pr-4">
                {t("eraktkosh_blood_bank")}
              </TableHead>
              <TableHead className="w-35 px-2 @6xl:w-56 @6xl:px-4">
                {t("eraktkosh_availability")}
              </TableHead>
              <TableHead className="w-36 px-2 @6xl:w-42 @6xl:px-4 @7xl:w-48">
                {t("eraktkosh_last_updated")}
              </TableHead>
              <TableHead className="w-34 px-2 @6xl:w-38 @6xl:px-4">
                {t("eraktkosh_type")}
              </TableHead>
              <TableHead className="w-28 px-2 @6xl:w-32 @6xl:px-4">
                {t("eraktkosh_ownership")}
              </TableHead>
              <TableHead className="w-60 pr-4 pl-2 @6xl:w-70 @6xl:pl-4 @7xl:w-76">
                {t("eraktkosh_contact")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.bank.hospitalCode}>
                <TableCell className="py-3 pr-2 pl-4 @6xl:pr-4">
                  <NameAndAddress name={r.name} address={r.address} />
                </TableCell>
                <TableCell className="px-2 py-3 @6xl:px-4">
                  <StockChips stock={r.stock} />
                </TableCell>
                <TableCell className="px-2 py-3 @6xl:px-4">
                  <div className="flex flex-col items-start gap-1">
                    <LastUpdated r={r} />
                    <StaleBadge r={r} />
                  </div>
                </TableCell>
                <TableCell className="px-2 py-3 @6xl:px-4">
                  <TypeBadges type={r.type} />
                </TableCell>
                <TableCell className="px-2 py-3 @6xl:px-4">
                  <TypeBadges ownership={r.ownership} />
                </TableCell>
                <TableCell className="py-3 pr-4 pl-2 @6xl:pl-4">
                  <Contact phone={r.contact.phone} email={r.contact.email} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="flex flex-col gap-3 @4xl:hidden">
        {rows.map((r) => (
          <li
            key={r.bank.hospitalCode}
            className="flex flex-col gap-3 rounded-lg border bg-card p-4 text-sm shadow-xs"
          >
            <NameAndAddress name={r.name} address={r.address} />
            <StockChips stock={r.stock} />
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>{t("eraktkosh_last_updated")}:</span>
              <LastUpdated r={r} />
              <StaleBadge r={r} />
            </div>
            <div className="flex flex-wrap gap-1">
              <TypeBadges type={r.type} ownership={r.ownership} />
            </div>
            <Contact phone={r.contact.phone} email={r.contact.email} />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BloodBankTable;
