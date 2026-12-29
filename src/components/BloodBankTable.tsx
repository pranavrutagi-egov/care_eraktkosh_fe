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
    <div className="grid w-max grid-cols-3 gap-1">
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
      type: [cleanText(bank.type), cleanText(bank.hospitalType)]
        .filter(Boolean)
        .join(" · "),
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
        <Table className="table-fixed">
          <TableHeader>
            <TableRow>
              <TableHead>{t("eraktkosh_blood_bank")}</TableHead>
              <TableHead>{t("eraktkosh_address")}</TableHead>
              <TableHead className="w-60 @5xl:w-68">
                {t("eraktkosh_contact")}
              </TableHead>
              <TableHead className="w-52 @7xl:w-1/6">
                {t("eraktkosh_availability")}
              </TableHead>
              <TableHead className="w-40 @7xl:w-1/8">
                {t("eraktkosh_last_updated")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.bank.hospitalCode}>
                <TableCell className="wrap-break-word whitespace-normal">
                  <div className="font-medium">{r.name}</div>
                  <div className="text-muted-foreground">{r.type}</div>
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
                  <Contact phone={r.contact.phone} email={r.contact.email} />
                </TableCell>
                <TableCell>
                  <StockChips stock={r.stock} />
                </TableCell>
                <TableCell>
                  <div className="flex flex-col items-start gap-1">
                    <LastUpdated r={r} />
                    <StaleBadge r={r} />
                  </div>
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
            <div>
              <div className="font-medium">{r.name}</div>
              <div className="text-muted-foreground">{r.type}</div>
            </div>
            {r.address && (
              <p className="line-clamp-2 text-muted-foreground">{r.address}</p>
            )}
            <StockChips stock={r.stock} />
            <Contact phone={r.contact.phone} email={r.contact.email} />
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>{t("eraktkosh_last_updated")}:</span>
              <LastUpdated r={r} />
              <StaleBadge r={r} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BloodBankTable;
