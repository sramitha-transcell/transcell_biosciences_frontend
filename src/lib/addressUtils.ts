import type { Address } from "@/services/types";

// Helper function to convert Address object to string format (for display/legacy)
export function addressToString(address: Address | string | undefined): string {
  if (!address) return "";
  if (typeof address === "string") return address;
  
  const addr = address as any;
  const parts = [
    addr['street_no'],
    addr['block'],
    addr['area'],
    addr['city'],
    addr['state'],
    addr['pincode'],
  ].filter(Boolean);
  
  return parts.join(", ");
}

// Helper function to parse string address into Address object
export function parseStringAddress(addressString: string): Address {
  // If it's already an address object, return it
  if (typeof addressString !== "string") {
    return addressString as Address;
  }
  
  // Try to parse comma-separated values
  const parts = addressString.split(",").map(s => s.trim());
  
  return {
    ['street_no']: parts[0] || "",
    ['block']: parts[1] || "",
    ['area']: parts[2] || "",
    city: parts[3] || "",
    state: parts[4] || "",
    ['pincode']: parts[5] || "",
  } as Address;
}

// Extract form fields from Address object
export function addressToFormFields(address: Address | string | undefined) {
  const addr = typeof address === "string" ? parseStringAddress(address) : address;
  const addrAny = addr as any;
  
  return {
    street_no: addrAny?.['street_no'] || "",
    block: addrAny?.['block'] || "",
    area: addrAny?.['area'] || "",
    city: addrAny?.['city'] || "",
    state: addrAny?.['state'] || "",
    pincode: addrAny?.['pincode'] || "",
  };
}

// Convert form fields back to Address object
export function formFieldsToAddress(fields: Record<string, string>): Address {
  const result: any = {
    ['street_no']: fields.street_no || undefined,
    ['block']: fields.block || undefined,
    ['area']: fields.area || undefined,
    city: fields.city || undefined,
    state: fields.state || undefined,
    ['pincode']: fields.pincode || undefined,
  };
  return result as Address;
}
