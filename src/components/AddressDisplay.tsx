import type { Address } from "@/services/types";

interface AddressDisplayProps {
  address: Address | string | undefined;
}

export function AddressDisplay({ address }: AddressDisplayProps) {
  if (!address) return <span>-</span>;

  // Handle string addresses (legacy)
  if (typeof address === "string") {
    return <span>{address || "-"}</span>;
  }

  // Handle Address object
  const addr = address as Record<string, string>;
  const parts = [
    addr['street_no'],
    addr['block'],
    addr['area'],
    addr['city'],
    addr['state'],
    addr['pincode'],
  ].filter(Boolean);

  if (parts.length === 0) return <span>-</span>;

  return (
    <div className="space-y-1">
      {addr['street_no'] && (
        <div>
          <span className="font-medium text-xs text-muted-foreground">Street No.:</span> {addr['street_no']}
        </div>
      )}
      {addr['block'] && (
        <div>
          <span className="font-medium text-xs text-muted-foreground">Block:</span> {addr['block']}
        </div>
      )}
      {addr['area'] && (
        <div>
          <span className="font-medium text-xs text-muted-foreground">Area:</span> {addr['area']}
        </div>
      )}
      {addr['city'] && (
        <div>
          <span className="font-medium text-xs text-muted-foreground">City:</span> {addr['city']}
        </div>
      )}
      {addr['state'] && (
        <div>
          <span className="font-medium text-xs text-muted-foreground">State:</span> {addr['state']}
        </div>
      )}
      {addr['pincode'] && (
        <div>
          <span className="font-medium text-xs text-muted-foreground">Pincode:</span> {addr['pincode']}
        </div>
      )}
    </div>
  );
}
