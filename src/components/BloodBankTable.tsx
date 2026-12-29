import { FC } from "react";
import { useTranslation } from "react-i18next";

import {
  BLOOD_GROUPS,
  cleanText,
  findComponent,
  isOutOfStock,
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
  const present = BLOOD_GROUPS.filter((group) => stock[group]);
  if (!present.length) return <span className="text-muted-foreground">-</span>;
  return (
    <div className="flex max-w-56 flex-wrap gap-1 whitespace-normal">
      {isOutOfStock(stock) && (
        <span className="w-full text-sm font-medium text-destructive">
          {t("eraktkosh_not_available")}
        </span>
      )}
      {present.map((group) => {
        const count = stock[group]!;
        const isNegative = count.qty === 0 && /^-/.test(count.raw);
        const reported = t("eraktkosh_reported_value", { value: count.raw });
        const chip = (
          <Badge
            variant={
              count.qty === null
                ? "amber"
                : count.qty > 0
                  ? "green"
                  : "secondary"
            }
            className={cn(
              "w-12 justify-center px-1 tabular-nums",
              count.qty === 0 && "text-muted-foreground",
            )}
          >
            {group} {count.qty ?? "?"}
          </Badge>
        );
        return isNegative || count.qty === null ? (
          <TooltipComponent key={group} content={reported}>
            <button
              type="button"
              aria-label={`${group} ${count.qty ?? "?"}, ${reported}`}
              className={cn(triggerFocus, "rounded-sm")}
            >
              {chip}
            </button>
          </TooltipComponent>
        ) : (
          <span key={group}>{chip}</span>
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
      hospitalType: cleanText(bank.hospitalType),
      name: cleanText(bank.hospitalname) || "-",
      address: cleanText(bank.hospitaladd),
    };
  });

  type Row = (typeof rows)[number];

  const TypeBadges = ({ r }: { r: Row }) =>
    (r.type || r.hospitalType) && (
      <div className="flex flex-wrap gap-1">
        {r.type && <Badge variant="secondary">{r.type}</Badge>}
        {r.hospitalType && <Badge variant="outline">{r.hospitalType}</Badge>}
      </div>
    );

  /** Portal: offline "0" is live, so show a pill instead of the date. */
  const LastUpdated = ({ r }: { r: Row }) =>
    r.bank.offline === "0" ? (
      <Badge variant="success">{t("eraktkosh_live")}</Badge>
    ) : (
      <span className="whitespace-normal">{formatDateTime(r.entryDate)}</span>
    );

  const StaleBadge = ({ r }: { r: Row }) =>
    r.isStale && (
      <Badge variant="warning">
        {t("eraktkosh_stale_entry", { count: STALE_ENTRY_DAYS })}
      </Badge>
    );

  return (
    <div className="@container">
      <div className="hidden @3xl:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[20%]">
                {t("eraktkosh_blood_bank")}
              </TableHead>
              <TableHead className="w-[34%]">
                {t("eraktkosh_address")}
              </TableHead>
              <TableHead className="w-[14%]">
                {t("eraktkosh_contact")}
              </TableHead>
              <TableHead className="w-[19%]">
                {t("eraktkosh_availability")}
              </TableHead>
              <TableHead className="w-[13%]">
                {t("eraktkosh_last_updated")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.bank.hospitalCode}>
                <TableCell className="whitespace-normal">
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold">{r.name}</span>
                    <TypeBadges r={r} />
                  </div>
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
                  <Contact phone={r.contact.phone} email={r.contact.email} />
                </TableCell>
                <TableCell className="whitespace-normal">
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
      <ul className="flex flex-col gap-2 @3xl:hidden">
        {rows.map((r) => (
          <li
            key={r.bank.hospitalCode}
            className="flex flex-col gap-2 rounded-md border bg-card p-3"
          >
            <div className="flex flex-col gap-1">
              <span className="font-semibold">{r.name}</span>
              <TypeBadges r={r} />
            </div>
            {r.address && (
              <p className="line-clamp-2 text-sm text-muted-foreground">
                {r.address}
              </p>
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
