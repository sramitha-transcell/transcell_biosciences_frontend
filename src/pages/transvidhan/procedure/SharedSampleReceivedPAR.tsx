import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useMemo } from "react";

export type PARField = {
  key: string;
  label: string;
  type?: "text" | "number" | "date";
};

export const CD34_FIELDS: PARField[] = [
  { key: "sample_source", label: "Sample Source", type: "text" },
  { key: "date_of_procedure", label: "Date of Procedure", type: "date" },
  { key: "product_volume", label: "Product Volume (ml)", type: "number" },
  { key: "pre_wbc", label: "Pre Processing WBC (per μL)", type: "number" },
  { key: "pre_total_cd34", label: "Pre Processing Total CD34 (per μL)", type: "number" },
  { key: "pre_viable_cd34", label: "Pre Processing Viable CD34 (per μL)", type: "number" },
  { key: "pre_viable_cd45", label: "Pre Processing Viable CD45+ Cells (per μL)", type: "number" },
  { key: "pre_cd34_viability", label: "Pre Processing CD34+ Viability (%) 7AAD", type: "number" },
  { key: "pre_total_cd3", label: "Pre Processing Total CD3 (per μL)", type: "number" },
  { key: "pre_viable_cd34_kg", label: "Pre Processing Viable CD34+ Cells / Kg Body weight", type: "number" },
  { key: "post_wbc", label: "Post Processing WBC (per μL)", type: "number" },
  { key: "post_total_cd34", label: "Post Processing Total CD34 (per μL)", type: "number" },
  { key: "post_viable_cd34", label: "Post Processing Viable CD34 (per μL)", type: "number" },
  { key: "post_viable_cd45", label: "Post Processing Viable CD45+ Cells (per μL)", type: "number" },
  { key: "post_cd34_viability", label: "Post Processing CD34+ Viability (%) 7AAD", type: "number" },
  { key: "post_total_cd3", label: "Post Processing Total CD3 (per μL)", type: "number" },
  { key: "post_viable_cd34_kg", label: "Post Processing Viable CD34+ Cells / Kg Body weight", type: "number" }
];

export const TCR_FIELDS: PARField[] = [
  { key: "sample_source", label: "Sample Source", type: "text" },
  { key: "date_of_procedure", label: "Date of Procedure", type: "date" },
  { key: "product_volume_tcr", label: "Product Volume (ml) for TCR DEPLETION", type: "number" },
  { key: "product_volume_cd45ra", label: "Product Volume (ml) for CD45RA DEPLETION", type: "number" },
  { key: "pre_wbc", label: "Pre Processing WBC (per μL)", type: "number" },
  { key: "pre_total_cd34", label: "Pre Processing Total CD34 (per μL)", type: "number" },
  { key: "pre_viable_cd34", label: "Pre Processing Viable CD34 (per μL)", type: "number" },
  { key: "pre_viable_cd45", label: "Pre Processing Viable CD45+ Cells (per μL)", type: "number" },
  { key: "pre_cd34_viability", label: "Pre Processing CD34+ Viability (%) 7AAD", type: "number" },
  { key: "pre_total_cd3", label: "Pre Processing Total CD3 (per μL)", type: "number" },
  { key: "pre_viable_cd34_kg", label: "Pre Processing Viable CD34+ Cells / Kg Body weight", type: "number" },
  { key: "pre_tcr_ab", label: "Pre Processing TCR αβ (per μL)", type: "number" },
  { key: "pre_tcr_gd", label: "Pre Processing TCRγδ (per μL)", type: "number" },
  { key: "pre_cd45_ro", label: "Pre Processing CD45 RO (per μL)", type: "number" },
  { key: "pre_cd45_ra", label: "Pre Processing CD45 RA (per μL)", type: "number" },
  { key: "post_wbc", label: "Post Processing WBC (per μL)", type: "number" },
  { key: "post_total_cd34", label: "Post Processing Total CD34 (per μL)", type: "number" },
  { key: "post_viable_cd34", label: "Post Processing Viable CD34 (per μL)", type: "number" },
  { key: "post_viable_cd45", label: "Post Processing Viable CD45+ Cells (per μL)", type: "number" },
  { key: "post_cd34_viability", label: "Post Processing CD34+ Viability (%) 7AAD", type: "number" },
  { key: "post_total_cd3", label: "Post Processing Total CD3 (per μL)", type: "number" },
  { key: "post_viable_cd34_kg", label: "Post Processing Viable CD34+ Cells / Kg Body weight", type: "number" },
  { key: "post_tcr_ab", label: "Post Processing TCR αβ (per μL)", type: "number" },
  { key: "post_tcr_gd", label: "Post Processing TCRγδ (per μL)", type: "number" },
  { key: "post_cd45_ro", label: "Post Processing CD45 RO (per μL)", type: "number" },
  { key: "post_cd45_ra", label: "Post Processing CD45 RA (per μL)", type: "number" }
];

export const DEFAULT_FIELDS: PARField[] = [
  { key: "total_cassettes_cryo_preserved", label: "Total no of cassettes cryo preserved", type: "number" },
  { key: "cryopreservation_expiry_date", label: "Cryopreservation Expiry Date", type: "date" },
  { key: "product_code", label: "Product Code", type: "text" },
  { key: "sample_source", label: "Sample Source", type: "text" },
  { key: "apheresis_done_date", label: "Apheresis done Date", type: "date" },
  { key: "initial_sample_volume_ml", label: "Initial Sample Volume (mL)", type: "number" },
  { key: "viable_cd45_count_cells_per_ul", label: "Viable CD45 Count (Cells/μL)", type: "number" },
  { key: "cd34_percent_of_cd45", label: "CD34% of CD45 (%)", type: "number" },
  { key: "total_cd34_count_cells_per_ul", label: "Total CD34 Count (Cells/μL)", type: "number" },
  { key: "viability_cd34_percent", label: "Viability of CD34% (%)", type: "number" },
  { key: "final_product_volume_ml", label: "Final Product Volume (mL)", type: "number" },
  { key: "volume_per_bag_ml", label: "Volume / Bag (mL)", type: "number" }
];

interface Props {
  packageName?: string;
  value: Record<string, any>;
  onChange: (val: Record<string, any>) => void;
  disabled?: boolean;
}

export function getFieldsForPackage(packageName?: string): PARField[] {
  const pName = packageName?.toLowerCase() || "";
  if (pName.includes("cd34")) return CD34_FIELDS;
  if (pName.includes("depletion") || pName.includes("tcr")) return TCR_FIELDS;
  return DEFAULT_FIELDS;
}

export function validatePAR(packageName: string | undefined, data: Record<string, any>): string | null {
  const fields = getFieldsForPackage(packageName);
  for (const f of fields) {
    const val = data[f.key];
    if (val === undefined || val === null || val === "") {
      return `Please fill in the mandatory field: ${f.label}`;
    }
    if (f.type === "number" && isNaN(Number(val))) {
      return `Field must be a valid number: ${f.label}`;
    }
  }
  return null;
}

export function SharedSampleReceivedPAR({ packageName, value, onChange, disabled }: Props) {
  const fields = useMemo(() => getFieldsForPackage(packageName), [packageName]);

  const handleChange = (key: string, val: string, type?: string) => {
    let parsed: any = val;
    if (type === "number") {
      parsed = val ? Number(val) : "";
    }
    onChange({ ...value, [key]: parsed });
  };

  return (
    <div className="rounded-lg border bg-background p-3 sm:p-4 shadow-sm mt-4">
      <p className="text-xs sm:text-sm font-semibold text-foreground">
        Product Accountability Record {packageName ? `(${packageName})` : ""}
      </p>
      <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 sm:mt-1">
        All fields below are mandatory (as per the accountability sheet).
      </p>
      <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
        {fields.map((f) => (
          <div key={f.key} className="space-y-1.5 sm:space-y-2">
            <Label className="text-xs sm:text-sm">
              {f.label} <span className="text-destructive">*</span>
            </Label>
            <Input
              type={f.type || "text"}
              value={value[f.key] !== undefined ? value[f.key] : ""}
              onChange={(e) => handleChange(f.key, e.target.value, f.type)}
              placeholder={f.type === "number" ? "0" : ""}
              disabled={disabled}
              className="h-9 sm:h-10 text-sm"
              step={f.type === "number" ? "any" : undefined}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
