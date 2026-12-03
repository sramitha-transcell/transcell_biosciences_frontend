import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { getNotificationTemplate, createNotificationTemplate, updateNotificationTemplate, clearSelectedNotificationTemplate } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import type { RootState } from "@/redux/Reducer/root-reducer";

interface TemplateFormData {
  template_category: string;
  message_type: string;
  subject: string;
  description: string;
  sms_description: string;
  email_template_id: string;
  sms_template_id: string;
  is_active: boolean;
}

const availableVariables = [
  "[USER_NAME]",
  "[APP_NAME]",
  "[CLIENT_ID]"
];

export default function CreateEditTemplate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const dispatch = useDispatch<AppDispatch>();
  const isEditMode = !!id;

  const templateData = useSelector((state: RootState) => state.notificationTemplate?.selected);
  const templateLoading = useSelector((state: RootState) => state.notificationTemplate?.loading || false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<TemplateFormData>({
    template_category: "",
    message_type: "",
    subject: "",
    description: "",
    sms_description: "",
    email_template_id: "",
    sms_template_id: "",
    is_active: true,
  });

  useEffect(() => {
    if (isEditMode && id) {
      dispatch(getNotificationTemplate(Number(id)) as any).catch((error: any) => {
        toast({
          title: "Error",
          description: error.message || "Failed to fetch template",
          variant: "destructive",
        });
      });
    } else {
      // Clear selected template when creating a new one
      dispatch(clearSelectedNotificationTemplate() as any);
    }
  }, [id, isEditMode, dispatch, toast]);

  // Cleanup: clear selected template when component unmounts
  useEffect(() => {
    return () => {
      dispatch(clearSelectedNotificationTemplate() as any);
    };
  }, [dispatch]);

  // Populate form when template data is loaded
  useEffect(() => {
    if (isEditMode && templateData && !templateLoading) {
      setFormData({
        template_category: templateData.template_category || "",
        message_type: templateData.message_type || "",
        subject: templateData.subject || "",
        description: templateData.description || "",
        sms_description: templateData.sms_description || "",
        email_template_id: templateData.email_template_id || "",
        sms_template_id: templateData.sms_template_id || "",
        is_active: templateData.is_active !== false,
      });
    }
  }, [templateData, isEditMode, templateLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.template_category) {
      toast({
        title: "Error",
        description: "Template Category is required",
        variant: "destructive",
      });
      return;
    }

    if (!formData.message_type) {
      toast({
        title: "Error",
        description: "Please select a message type",
        variant: "destructive",
      });
      return;
    }

    if (formData.message_type === "EMAIL" || formData.message_type === "BOTH") {
      if (!formData.subject) {
        toast({
          title: "Error",
          description: "Subject is required when Email is selected",
          variant: "destructive",
        });
        return;
      }
      if (!formData.description) {
        toast({
          title: "Error",
          description: "Description is required when Email is selected",
          variant: "destructive",
        });
        return;
      }
    }

    if (formData.message_type === "SMS" || formData.message_type === "BOTH") {
      if (!formData.sms_description) {
        toast({
          title: "Error",
          description: "SMS Description is required when SMS is selected",
          variant: "destructive",
        });
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        template_category: formData.template_category,
        message_type: formData.message_type,
        subject: formData.subject || undefined,
        description: formData.description || undefined,
        sms_description: formData.sms_description || undefined,
        email_template_id: formData.email_template_id || undefined,
        sms_template_id: formData.sms_template_id || undefined,
        is_active: formData.is_active,
      };

      if (isEditMode && id) {
        await dispatch(updateNotificationTemplate(Number(id), payload) as any);
        toast({
          title: "Success",
          description: "Template updated successfully",
        });
      } else {
        await dispatch(createNotificationTemplate(payload) as any);
        toast({
          title: "Success",
          description: "Template created successfully",
        });
      }

      navigate("/settings/email-sms-services/templates");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || `Failed to ${isEditMode ? "update" : "create"} template`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEditMode && templateLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-4 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mr-2">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <span className="text-foreground font-medium">
          {isEditMode ? "Edit Template" : "Create Template"}
        </span>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>{isEditMode ? "Edit Template" : "Create Template"}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
                {/* Template Category */}
                <div className="space-y-2">
                  <Label htmlFor="template_category">
                    Template Category <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="template_category"
                    value={formData.template_category}
                    onChange={(e) => setFormData((prev) => ({ ...prev, template_category: e.target.value }))}
                    placeholder="e.g., LOGIN_OTP, SALES_HEAD_APPROVAL_REQUEST"
                  />
                </div>

                {/* Message Type */}
                <div className="space-y-2">
                  <Label htmlFor="message_type">
                    Message Type <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.message_type}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, message_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Message Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EMAIL">EMAIL</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                      <SelectItem value="BOTH">BOTH</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Subject */}
                {(formData.message_type === "EMAIL" || formData.message_type === "BOTH") && (
                  <div className="space-y-2">
                    <Label htmlFor="subject">
                      Subject <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="subject"
                      value={formData.subject}
                      onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
                      placeholder="Email subject"
                    />
                  </div>
                )}

                {/* Email Description */}
                {(formData.message_type === "EMAIL" || formData.message_type === "BOTH") && (
                  <div className="space-y-2">
                    <Label htmlFor="description">
                      Email Description <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Email description"
                      rows={6}
                    />
                  </div>
                )}

                {/* SMS Template ID */}
                {(formData.message_type === "SMS" || formData.message_type === "BOTH") && (
                  <div className="space-y-2">
                    <Label htmlFor="sms_template_id">
                      SMS Template ID
                    </Label>
                    <Input
                      id="sms_template_id"
                      value={formData.sms_template_id}
                      onChange={(e) => setFormData((prev) => ({ ...prev, sms_template_id: e.target.value }))}
                      placeholder="e.g., 66c2db68d6fc0563c72ab2a2"
                    />
                  </div>
                )}

                {/* SMS Description */}
                {(formData.message_type === "SMS" || formData.message_type === "BOTH") && (
                  <div className="space-y-2">
                    <Label htmlFor="sms_description">
                      SMS Description <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="sms_description"
                      value={formData.sms_description}
                      onChange={(e) => setFormData((prev) => ({ ...prev, sms_description: e.target.value }))}
                      placeholder="SMS description"
                      rows={6}
                    />
                  </div>
                )}

                {/* Email Template ID */}
                {(formData.message_type === "EMAIL" || formData.message_type === "BOTH") && (
                  <div className="space-y-2">
                    <Label htmlFor="email_template_id">
                      Email Template ID
                    </Label>
                    <Input
                      id="email_template_id"
                      value={formData.email_template_id}
                      onChange={(e) => setFormData((prev) => ({ ...prev, email_template_id: e.target.value }))}
                      placeholder="Email template ID"
                    />
                  </div>
                )}

                {/* Available Variables */}
                <div className="space-y-2">
                  <Label>Available Variables:</Label>
                  <div className="flex flex-wrap gap-2">
                    {availableVariables.map((variable) => (
                      <span
                        key={variable}
                        className="px-3 py-1 bg-muted rounded-md text-sm font-mono cursor-pointer hover:bg-muted/80"
                        onClick={() => {
                          const activeTextarea = document.activeElement as HTMLTextAreaElement;
                          if (activeTextarea && activeTextarea.tagName === "TEXTAREA") {
                            const start = activeTextarea.selectionStart;
                            const end = activeTextarea.selectionEnd;
                            const text = activeTextarea.value;
                            const newText = text.substring(0, start) + variable + text.substring(end);
                            if (activeTextarea.id === "description") {
                              setFormData((prev) => ({ ...prev, description: newText }));
                            } else if (activeTextarea.id === "sms_description") {
                              setFormData((prev) => ({ ...prev, sms_description: newText }));
                            }
                            setTimeout(() => {
                              activeTextarea.focus();
                              activeTextarea.setSelectionRange(start + variable.length, start + variable.length);
                            }, 0);
                          }
                        }}
                      >
                        {variable}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate(-1)}
                    disabled={isSubmitting}
                  >
                    <X className="h-4 w-4 mr-2" />
                    CANCEL
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        SAVE
                      </>
                    )}
                  </Button>
                </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
