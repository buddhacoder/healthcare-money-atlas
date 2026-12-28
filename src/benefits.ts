// Only the explicitly supported single-component scenarios belong here.
// No benefit data is stored, sent to a server, or placed into investigation state.
export interface BenefitInputs {
  allowed: string;
  deductible: string;
  coinsurance: string;
  maximum: string;
  copay: string;
  rule: "deductible" | "copay" | "unknown";
  network: "yes" | "unknown" | "no";
  individual: "yes" | "unknown";
}
export type BenefitResult =
  | { ok: false; reasons: string[] }
  | {
      ok: true;
      allowed: number;
      patient: number;
      plan: number;
      deductible: number;
      coinsurance: number;
      copay: number;
      capped: boolean;
    };
function cents(s: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(s.trim())) return null;
  const n = Math.round(Number(s) * 100);
  return Number.isSafeInteger(n) && n >= 0 && n <= 100000000 ? n : null;
}
export function calculateBenefit(x: BenefitInputs): BenefitResult {
  const reasons: string[] = [];
  if (x.network !== "yes")
    reasons.push(
      "Confirm that this service is covered and every billing provider is in your exact plan network.",
    );
  if (x.individual !== "yes")
    reasons.push(
      "Confirm the applicable individual balances. Combined or embedded family rules need a plan-specific estimate.",
    );
  if (x.rule === "unknown")
    reasons.push("Confirm the cost-sharing rule for this specific service.");
  const allowed = cents(x.allowed),
    maximum = cents(x.maximum),
    deductible = cents(x.deductible),
    copay = cents(x.copay);
  if (allowed === null)
    reasons.push(
      "Enter an allowed amount from $0 to $1,000,000 with at most two decimal places. A billed charge is not an allowed amount.",
    );
  if (maximum === null)
    reasons.push("Enter the applicable remaining out-of-pocket maximum.");
  const rate = Number(x.coinsurance);
  if (
    x.rule === "deductible" &&
    (deductible === null ||
      !/^\d+(\.\d{1,2})?$/.test(x.coinsurance.trim()) ||
      rate < 0 ||
      rate > 100)
  )
    reasons.push(
      "Enter the remaining deductible and a coinsurance percentage from 0 to 100.",
    );
  if (x.rule === "copay" && copay === null)
    reasons.push("Enter the fixed copay for this component.");
  if (reasons.length || allowed === null || maximum === null)
    return { ok: false, reasons };
  const d = x.rule === "deductible" ? Math.min(allowed, deductible!) : 0;
  const c =
    x.rule === "deductible" ? Math.round(((allowed - d) * rate) / 100) : 0;
  const p = x.rule === "copay" ? Math.min(allowed, copay!) : 0;
  const uncapped = d + c + p,
    patient = Math.min(uncapped, maximum);
  return {
    ok: true,
    allowed,
    patient,
    plan: allowed - patient,
    deductible: d,
    coinsurance: c,
    copay: p,
    capped: patient < uncapped,
  };
}
export const emptyBenefit: BenefitInputs = {
  allowed: "",
  deductible: "",
  coinsurance: "",
  maximum: "",
  copay: "",
  rule: "unknown",
  network: "unknown",
  individual: "unknown",
};
