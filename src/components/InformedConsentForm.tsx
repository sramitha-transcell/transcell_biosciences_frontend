import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SignaturePad } from "@/components/SignaturePad";
import { uploadBase64 } from "@/services/api/fileUpload";
import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { updateTransvidanCase } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import { api } from "@/services/api";

interface InformedConsentFormProps {
  patientData?: any;
  isViewMode?: boolean;
  onSignatureSave?: (url: string) => Promise<void>;
}

export default function InformedConsentForm({ patientData, isViewMode = false, onSignatureSave }: InformedConsentFormProps) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [signature, setSignature] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [lastSignatureData, setLastSignatureData] = useState("");
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (patientData) {
      setName(patientData.first_name || "");
      setMobileNo(patientData.mobile_number || "");
      setDate(new Date().toISOString().split('T')[0]);

      // Load existing signature if available
      if (patientData.consent_signature) {
        setSignature(patientData.consent_signature);
        console.log("Loaded existing signature:", patientData.consent_signature);
      }
    }
  }, [patientData]);

  // Robust signature save with duplicate prevention
  const handleSignatureSave = useCallback(async (dataUrl: string) => {
    if (isViewMode || isUploading) {
      console.log("Ignoring save - view mode or uploading");
      return;
    }

    // Check if this is the same data as last time (duplicate prevention)
    if (dataUrl === lastSignatureData) {
      console.log("Ignoring duplicate signature data");
      return;
    }

    let uploadedUrl: string;

    // Check if it's already an uploaded URL (starts with https://) or a data URL
    if (dataUrl.startsWith('https://')) {
      console.log("Received uploaded URL directly:", dataUrl);
      uploadedUrl = dataUrl;
    } else if (dataUrl.startsWith('data:image/')) {
      // It's a data URL, need to upload it
      console.log("Received data URL, uploading...");

      // Check if signature is too small (likely incomplete)
      const base64Data = dataUrl.split(',')[1];
      if (base64Data && base64Data.length < 100) {
        console.log("Signature data too small, likely incomplete. Length:", base64Data.length);
        return;
      }

      console.log("Processing new signature data... Data length:", base64Data?.length);

      try {
        uploadedUrl = await uploadBase64(dataUrl, "signature.png", "transvidan");
        console.log("Signature uploaded to:", uploadedUrl);
      } catch (uploadError) {
        console.error("Failed to upload signature:", uploadError);
        toast.error("Failed to upload signature");
        return;
      }
    } else {
      console.log("Invalid signature data URL:", dataUrl.substring(0, 100));
      return;
    }

    setLastSignatureData(dataUrl);
    setIsUploading(true);

    try {
      setSignature(uploadedUrl);

      // Save signature to backend
      console.log("About to save signature - patientData:", patientData);
      console.log("patientData.id:", patientData?.id);
      console.log("patientData keys:", Object.keys(patientData || {}));

      if (onSignatureSave) {
        console.log("Using custom onSignatureSave callback");
        await onSignatureSave(uploadedUrl);
        toast.success("Signature saved successfully!");
      } else if (patientData?.id) {
        console.log("Saving signature to patient record:", patientData.id);
        try {
          console.log("Attempting Redux dispatch...");
          const result = await dispatch(updateTransvidanCase(patientData.id, { consent_signature: uploadedUrl }));
          console.log("Redux dispatch completed, result:", result);
          toast.success("Signature saved to patient record!");
        } catch (apiError) {
          console.error("Redux update failed, trying direct API call:", apiError);
          try {
            // Fallback: Direct API call using transvidan API
            console.log("Attempting direct API call...");
            const response = await api.transvidan.update(patientData.id, { consent_signature: uploadedUrl });
            console.log("Direct API call result:", response);
            toast.success("Signature saved to patient record!");
          } catch (directApiError: any) {
            console.error("Direct API call also failed:", directApiError);
            console.error("Direct API error details:", directApiError.response?.data || directApiError.message);
            toast.error("Signature uploaded but failed to save to patient record");
          }
        }
      } else {
        console.log("No patient ID available - patientData:", patientData);
        console.log("Available fields:", Object.keys(patientData || {}));
        toast.error("Cannot save signature - patient ID not found");
      }
    } catch (error: any) {
      console.error("Signature save error:", error);
      toast.error("Failed to save signature: " + error.message);
      // Reset on error to allow retry
      setLastSignatureData("");
    } finally {
      setIsUploading(false);
    }
  }, [isViewMode, isUploading, lastSignatureData, patientData, dispatch, onSignatureSave]);

  // Reset duplicate data when user starts new signature
  const handleSignatureStart = useCallback(() => {
    if (!isUploading) {
      setLastSignatureData("");
      console.log("Signature started - reset duplicate tracking");
    }
  }, [isUploading]);

  return (
    <Card>
      <CardHeader className="text-center border-b bg-primary/15">
        <CardTitle className="text-primary text-xl font-bold underline">
          INFORMED CONSENT FORM
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-6 bg-primary/10">
        {/* Header Info */}
        <div className="grid grid-cols-3 gap-4 pb-4 border-b">
          <div className="space-y-2">
            <Label htmlFor="name">Name:</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="date">Date:</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="mobileNo">Mobile No:</Label>
            <Input
              id="mobileNo"
              value={mobileNo}
              onChange={(e) => setMobileNo(e.target.value)}
              placeholder="Enter mobile number"
            />
          </div>
        </div>

        {/* Consent Text */}
        <div className="space-y-4 text-sm">
          <p>
            I,{" "}
            <Input
              className="inline-block w-48 mx-2 h-8"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter name"
            />{" "}
             aged (hereinafter mentioned as &quot;I&quot; or
            &quot;Me&quot;), referred by Dr.{" "}
            <Input
              className="inline-block w-48 mx-2 h-8"
              placeholder="Doctor name"
            />
            , hereby authorize Transcell Biosciences Private Limited
            (hereinafter referred to as the &quot;Company&quot;) to process the
            sample for HSCT Cryopreservation which will be referred to as
            &quot;Service&quot;.
          </p>

          <p className="font-medium">
            By signing this declaration of consent, I acknowledge that I have read and understood all the terms stated herein below:
          </p>

          <ol className="list-decimal list-inside space-y-3 pl-4">
            <li>
              The transplant physician has fully and clearly explained the benefits and limitations
              of the Service provided by the Company. I have been informed, and I have had the
              opportunity to discuss my questions or concerns with the Service provided by the
              Company. I hereby agree to submit the sample for the process as recommended by
              my transplant physician.
            </li>
            <li>
              I shall not hold the Company responsible or liable for the sample for any
              shortcoming during the course of Service. All such decisions shall be solely based on
              the medical information provided by my transplant physician and me.
            </li>
            <li>
              I understand that though the Service provides generally accurate results, several
              sources of errors are possible, that can contribute to the health condition and how
              they are collected, packed, and transported to the Company.
            </li>
            <li>
              I understand that the Company is not a specimen banking facility; therefore, the
              sample shall be discarded after storage period and that instructions for its return and
              shall not be available in the future.
            </li>
            <li>
              I understand that my data, including but not limited to my name, age, address,
              symptoms, descriptions, etc. in possession of the Company, is in safe custody and an
              encrypted form, and I hereby provide my consent to the Company for such data
              storage purpose.
            </li>
            <li>
              I understand that the Company shall not disclose or hand over the sample/data to
              anyone other than me unless required by law or expressly authorized by me.
            </li>
            <li>
              The payment for the chosen storage option is non-refundable after
              cryopreservation.
            </li>
            <li>
              I herein agree that I retain a copy of this consent form for any future use that may
              arise.
            </li>
          </ol>

          <p className="mt-6">
            I hereby give my free consent to the Company to proceed with the Service for the sample provided.
          </p>
        </div>

        {/* Signature Section */}
        <div className="space-y-2 pt-4 border-t">
          <Label>Signature of the Client/Guardian in case of a minor:</Label>
          {signature && !isViewMode ? (
            <div className="mb-4">
              <p className="text-sm text-muted-foreground mb-2">Current Signature:</p>
              <div className="border rounded-lg bg-white" style={{ width: '300px', height: '150px' }}>
                <img
                  src={signature}
                  alt="Current Signature"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    console.error("Failed to load current signature:", signature);
                    // Hide broken image
                    e.currentTarget.style.display = 'none';
                    // Show fallback
                    const fallback = document.createElement('div');
                    fallback.className = 'text-xs text-muted-foreground italic p-4';
                    fallback.textContent = 'Signature image unavailable - click link below to view';
                    e.currentTarget.parentNode?.appendChild(fallback);
                  }}
                  onLoad={() => {
                    console.log("Current signature loaded successfully");
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">You can draw or upload a new signature to replace the current one</p>
              {/* Always show fallback link */}
              <a
                href={signature}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs text-blue-600 hover:text-blue-800 underline mt-2"
              >
                View current signature in new tab
              </a>
            </div>
          ) : null}
          {!isViewMode ? (
            <>
              <SignaturePad
                onSignatureSave={handleSignatureSave}
                enabledTabs={["draw", "upload"]}
              />
              {isUploading && (
                <p className="text-sm text-muted-foreground">Uploading signature...</p>
              )}
            </>
          ) : (
            <div className="p-4 bg-gray-50 rounded-lg border">
              <p className="text-sm text-muted-foreground mb-2">Signature:</p>
              {signature ? (
                <div className="border rounded-lg bg-white" style={{ width: '300px', height: '150px' }}>
                  <img
                    src={signature}
                    alt="Signature"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      console.error("Failed to load signature:", signature);
                      e.currentTarget.style.display = 'none';
                    }}
                    onLoad={() => {
                      console.log("Signature loaded successfully");
                    }}
                  />
                </div>
              ) : (
                <p className="text-muted-foreground italic">No signature on record</p>
              )}
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="pt-4 border-t text-xs text-muted-foreground space-y-2">
          <p className="font-medium">
            Service Note: Hematopoietic Stem Cell Transplantation (HSCT) is required for clients with a particular disease(s).
          </p>
          <p>
            Hematopoietic stem cell (HSC) supplies are either enriched or depleted for particular cell populations. After this procedure,
            HSCs were given back to the patient for transplantation or cryopreservation, based on the Client and transplant physician request
            and confirmation.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
