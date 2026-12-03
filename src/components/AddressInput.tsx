import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Address } from "@/services/types";

interface AddressInputProps {
  address: Address;
  onChange: (address: Address) => void;
  errors?: Record<string, string>;
  prefix?: string;
  disabled?: boolean;
  required?: boolean;
}

export function AddressInput({
  address,
  onChange,
  errors = {},
  prefix = "",
  disabled = false,
  required = true,
}: AddressInputProps) {
  const handleChange = (field: string, value: string) => {
    // Special handling for pincode - only allow digits
    if (field === "pincode") {
      value = value.replace(/\D/g, "").slice(0, 6);
    }
    
    const newAddress = {
      ...address,
      [field]: value,
    } as Address;
    
    onChange(newAddress);
  };

  const getErrorKey = (field: string) => {
    const key = prefix ? `${prefix}_${field}` : field;
    return key;
  };

  const validatePincode = (value: string) => {
    if (!/^\d{6}$/.test(value)) {
      return "Pincode must be 6 digits";
    }
    return "";
  };

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor={`${prefix}_street`}>
            Street No. {required && <span className="text-red-500">*</span>}
          </Label>
          <Input
            id={`${prefix}_street`}
            value={(address as any)['street_no'] || ""}
            onChange={(e) => handleChange("street_no", e.target.value)}
            placeholder="Enter street number"
            disabled={disabled}
            className={errors[getErrorKey("street_no")] ? "border-red-500" : ""}
          />
          {errors[getErrorKey("street_no")] && (
            <p className="text-xs text-red-500">{errors[getErrorKey("street_no")]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${prefix}_block`}>
            Block {required && <span className="text-red-500">*</span>}
          </Label>
          <Input
            id={`${prefix}_block`}
            value={(address as any)['block'] || ""}
            onChange={(e) => handleChange("block", e.target.value)}
            placeholder="Enter block"
            disabled={disabled}
            className={errors[getErrorKey("block")] ? "border-red-500" : ""}
          />
          {errors[getErrorKey("block")] && (
            <p className="text-xs text-red-500">{errors[getErrorKey("block")]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${prefix}_area`}>
            Area {required && <span className="text-red-500">*</span>}
          </Label>
          <Input
            id={`${prefix}_area`}
            value={(address as any)['area'] || ""}
            onChange={(e) => handleChange("area", e.target.value)}
            placeholder="Enter area"
            disabled={disabled}
            className={errors[getErrorKey("area")] ? "border-red-500" : ""}
          />
          {errors[getErrorKey("area")] && (
            <p className="text-xs text-red-500">{errors[getErrorKey("area")]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${prefix}_city`}>
            City {required && <span className="text-red-500">*</span>}
          </Label>
          <Input
            id={`${prefix}_city`}
            value={address.city || ""}
            onChange={(e) => handleChange("city", e.target.value)}
            placeholder="Enter city"
            disabled={disabled}
            className={errors[getErrorKey("city")] ? "border-red-500" : ""}
          />
          {errors[getErrorKey("city")] && (
            <p className="text-xs text-red-500">{errors[getErrorKey("city")]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${prefix}_state`}>
            State {required && <span className="text-red-500">*</span>}
          </Label>
          <Input
            id={`${prefix}_state`}
            value={address.state || ""}
            onChange={(e) => handleChange("state", e.target.value)}
            placeholder="Enter state"
            disabled={disabled}
            className={errors[getErrorKey("state")] ? "border-red-500" : ""}
          />
          {errors[getErrorKey("state")] && (
            <p className="text-xs text-red-500">{errors[getErrorKey("state")]}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${prefix}_pincode`}>
            Pincode {required && <span className="text-red-500">*</span>}
          </Label>
          <Input
            id={`${prefix}_pincode`}
            value={(address as any)['pincode'] || ""}
            onChange={(e) => handleChange("pincode", e.target.value)}
            placeholder="Enter 6-digit pincode"
            maxLength={6}
            disabled={disabled}
            className={errors[getErrorKey("pincode")] ? "border-red-500" : ""}
          />
          {errors[getErrorKey("pincode")] && (
            <p className="text-xs text-red-500">{errors[getErrorKey("pincode")]}</p>
          )}
        </div>
      </div>
    </div>
  );
}
