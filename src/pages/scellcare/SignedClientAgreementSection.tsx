import { Check, FileCheck, Loader2, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useScellCareWorkflow } from "./ScellCareWorkflowContext";

const SignedClientAgreementSection = () => {
  const {
    id,
    navigate,
    currentLead,
    errors,
    documents,
    isGeneratingPDF,
    isAdmin,
    canViewCompletedStages,
    agreementFullySignedOnLead,
    canNavigateToAgreement,
    signedAgreementCompleted,
    showSignedAgreementTab,
    handleRegenerateAgreement,
    handleCompleteSignedAgreement,
    handleDownloadAgreementClick,
    navigateToTab,
    resolveDefaultTab,
  } = useScellCareWorkflow();

  if (!showSignedAgreementTab) {
    return (
      <Card>
        <CardContent className="p-6 text-center space-y-3">
          <p className="text-muted-foreground text-sm">
            This section is not available at the current workflow stage or for your role.
          </p>
          <Button variant="outline" size="sm" onClick={() => navigateToTab(resolveDefaultTab())}>
            Go to Current Stage
          </Button>
        </CardContent>
      </Card>
    );
  }

  const docData = documents.clientAgreement;
  const hasError = errors.clientAgreement && !docData.uploaded;

  return (
    <Card className={signedAgreementCompleted ? "border-green-200 bg-green-50/30 dark:bg-green-950/10" : ""}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Signed Client Agreement
          {signedAgreementCompleted && (
            <>
              <Check className="w-5 h-5 text-green-500" />
              <span className="text-xs font-normal text-blue-600 dark:text-blue-400 ml-auto">
                {canViewCompletedStages || (!isAdmin && agreementFullySignedOnLead)
                  ? "(Completed - View Only)"
                  : "(Completed)"}
              </span>
            </>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div
          className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-lg border-2 transition-all ${
            docData.uploaded
              ? "bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-700"
              : hasError
                ? "border-red-500"
                : "bg-muted/30 border-dashed"
          }`}
        >
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              {canNavigateToAgreement ? (
                <Button
                  variant="link"
                  className="p-0 h-auto font-semibold text-primary hover:text-primary/80"
                  onClick={() => navigate(`/scellcare/workflow/${id}/agreement`)}
                >
                  Signed Client Agreement <span className="text-red-500">*</span>
                </Button>
              ) : (
                <span className="font-semibold text-sm">
                  Signed Client Agreement <span className="text-red-500">*</span>
                </span>
              )}
              {docData.uploaded ? (
                <FileCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
              ) : (
                <span className="text-xs px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 rounded">
                  Pending
                </span>
              )}
            </div>
            {hasError && <p className="text-sm text-red-500 mt-1">{errors.clientAgreement}</p>}
          </div>

          <div className="flex flex-wrap gap-2 w-full sm:w-auto">
            {(canNavigateToAgreement || agreementFullySignedOnLead) && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/scellcare/workflow/${id}/agreement`)}
                className="gap-2 w-full sm:w-auto"
              >
                {docData.uploaded ? "Edit Agreement" : "Sign Now"}
              </Button>
            )}
            {currentLead?.client_agreement_pdf_link && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadAgreementClick}
                className="gap-2 w-full sm:w-auto"
              >
                <Download className="h-4 w-4" />
                Download Agreement PDF
              </Button>
            )}
            {isAdmin && docData.uploaded && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleRegenerateAgreement}
                disabled={isGeneratingPDF}
                className="gap-2 w-full sm:w-auto text-amber-600 border-amber-600 hover:bg-amber-50"
              >
                {isGeneratingPDF ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Regenerate Agreement"
                )}
              </Button>
            )}
          </div>
        </div>

        {docData.uploaded && (!currentLead?.client_agreement_pdf_link || currentLead?.status === "Signed Client Agreement") && (
          <div className="flex justify-end">
            <Button
              onClick={handleCompleteSignedAgreement}
              size="sm"
              className="w-auto"
              disabled={isGeneratingPDF}
            >
              {isGeneratingPDF ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Generating PDF...
                </>
              ) : (
                !currentLead?.client_agreement_pdf_link
                  ? "Generate Agreement PDF & Proceed"
                  : "Proceed to Technical Processing"
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SignedClientAgreementSection;
