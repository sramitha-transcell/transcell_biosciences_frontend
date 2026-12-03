import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Check, X, Edit, Power, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useDispatch, useSelector } from "react-redux";
import { getUserServerSettingsByCode, upsertUserServerSettings } from "@/redux/Action/action";
import { apiCall } from "@/services/api";
import type { RootState } from "@/redux/Reducer/root-reducer";
import type { AppDispatch } from "@/redux/store";
import type { UserServerSettings, Field, Section } from "@/services/types/userServerSettings";

export default function ConfigureProvider() {
  const { type, code } = useParams<{ type: "email" | "sms"; code: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  
  const providerData = useSelector((state: RootState) => state.userServerSettings?.selected);
  const loading = useSelector((state: RootState) => state.userServerSettings?.loading || false);
  
  const [formData, setFormData] = useState<UserServerSettings | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  // Fetch provider data
  useEffect(() => {
    if (code) {
      dispatch(getUserServerSettingsByCode(code) as any);
    }
  }, [code, dispatch]);

  // Update form data when provider data loads
  useEffect(() => {
    if (providerData) {
      setFormData(providerData);
    }
  }, [providerData]);

  const handleFieldChange = (sectionIndex: number, fieldIndex: number, value: any) => {
    if (!formData) return;
    
    const updatedFormData = {
      ...formData,
      sections: formData.sections ? formData.sections.map((section, sIndex) => {
        if (sIndex === sectionIndex) {
          return {
            ...section,
            fields: section.fields.map((field, fIndex) => {
              if (fIndex === fieldIndex) {
                return {
                  ...field,
                  value: value
                };
              }
              return field;
            })
          };
        }
        return section;
      }) : []
    };
    
    setFormData(updatedFormData);
  };

  const handleSave = async () => {
    if (!formData) return;

    setIsSubmitting(true);
    try {
      await dispatch(upsertUserServerSettings(formData) as any);
      toast({
        title: "Success",
        description: "Configuration saved successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save configuration",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    if (providerData) {
      setFormData(providerData);
      toast({
        title: "Reset",
        description: "Form has been reset to original values",
      });
    }
  };

  const handleTestConfiguration = async () => {
    if (!formData) return;

    setIsTesting(true);
    try {
      // Call test endpoint - adjust endpoint as needed
      await apiCall(`/user_server_settings/${formData.id}/test`, {
        method: "POST",
        body: JSON.stringify(formData),
      });
      toast({
        title: "Success",
        description: "Configuration test successful",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Configuration test failed",
        variant: "destructive",
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSetActive = async () => {
    if (!formData) return;

    setIsSubmitting(true);
    try {
      await apiCall(`/user_server_settings/${formData.id}/activation`, {
        method: "POST",
        body: JSON.stringify({
          setting_type: type === "email" ? "EMAIL" : "SMS"
        }),
      });
      toast({
        title: "Success",
        description: "Provider activated successfully. Other providers have been deactivated.",
      });
      navigate(-1);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to activate provider",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: Field, sectionIndex: number, fieldIndex: number) => {
    const currentValue = formData?.sections?.[sectionIndex]?.fields?.[fieldIndex]?.value || field.value || '';

    switch (field.field_type) {
      case 'text':
      case 'password':
        return (
          <div className="space-y-2">
            <Label htmlFor={field.field_key}>
              {field.field_name} {field.is_mandatory && <span className="text-red-500">*</span>}
            </Label>
            <Input
              id={field.field_key}
              type={field.field_type === 'password' ? 'password' : 'text'}
              value={currentValue}
              onChange={(e) => handleFieldChange(sectionIndex, fieldIndex, e.target.value)}
              placeholder={field.placeholder}
            />
          </div>
        );
      case 'textarea':
        return (
          <div className="space-y-2">
            <Label htmlFor={field.field_key}>
              {field.field_name} {field.is_mandatory && <span className="text-red-500">*</span>}
            </Label>
            <Textarea
              id={field.field_key}
              value={currentValue}
              onChange={(e) => handleFieldChange(sectionIndex, fieldIndex, e.target.value)}
              placeholder={field.placeholder}
              rows={3}
            />
          </div>
        );
      case 'select':
        return (
          <div className="space-y-2">
            <Label htmlFor={field.field_key}>
              {field.field_name} {field.is_mandatory && <span className="text-red-500">*</span>}
            </Label>
            <Select
              value={currentValue}
              onValueChange={(value) => handleFieldChange(sectionIndex, fieldIndex, value)}
            >
              <SelectTrigger>
                <SelectValue placeholder={field.placeholder} />
              </SelectTrigger>
              <SelectContent>
                {field.allowed_values?.map((option: any, index: number) => (
                  <SelectItem key={index} value={option.value || option}>
                    {option.label || option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );
      default:
        return (
          <div className="space-y-2">
            <Label>{field.field_name}</Label>
            <Input
              value={currentValue}
              onChange={(e) => handleFieldChange(sectionIndex, fieldIndex, e.target.value)}
              placeholder={field.placeholder}
            />
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!formData) {
    return (
      <div className="p-4 lg:p-8 space-y-6">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Provider not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="text-sm text-muted-foreground">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mr-2">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <span className="text-foreground font-medium">
          {type === "email" ? "Email Service provider" : "SMS Service provider"} / {formData.name}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Provider Info */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <div className="flex flex-col items-center text-center space-y-4">
                {formData.logo ? (
                  <div className="w-24 h-24 rounded-lg border-2 border-primary flex items-center justify-center bg-white dark:bg-gray-800">
                    <img 
                      src={formData.logo} 
                      alt={formData.name}
                      className="h-20 w-20 object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-24 h-24 rounded-lg border-2 border-primary flex items-center justify-center bg-white dark:bg-gray-800">
                    <span className="text-2xl font-bold text-primary">{formData.name.charAt(0)}</span>
                  </div>
                )}
                <div>
                  <CardTitle className="text-xl">{formData.name}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">Cloud Communication Platform</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {formData.description && (
                <p className="text-sm text-muted-foreground">
                  {formData.description}
                </p>
              )}
              <div className="space-y-2">
                {formData.redirection_link && (
                  <Button variant="outline" className="w-full" asChild>
                    <a href={formData.redirection_link} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Create Account Now
                    </a>
                  </Button>
                )}
                {formData.documentation_link && (
                  <Button variant="outline" className="w-full" asChild>
                    <a href={formData.documentation_link} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Read Documentations
                    </a>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Configuration Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{formData.name}</CardTitle>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleTestConfiguration}
                    disabled={isTesting}
                  >
                    {isTesting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Testing...
                      </>
                    ) : (
                      "TEST CONFIGURATION"
                    )}
                  </Button>
                  <Button
                    onClick={handleSetActive}
                    disabled={isSubmitting || formData.is_active}
                  >
                    <Power className="h-4 w-4 mr-2" />
                    SET AS ACTIVE
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {formData.sections?.map((section: Section, sectionIndex: number) => (
                <div key={section.section_key} className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold">{section.section_name}</h3>
                    {section.section_description && (
                      <p className="text-sm text-muted-foreground">{section.section_description}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {section.fields.map((field: Field, fieldIndex: number) => (
                      <div key={field.field_key}>
                        {renderField(field, sectionIndex, fieldIndex)}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button variant="outline" onClick={handleReset} disabled={isSubmitting}>
                  RESET
                </Button>
                <Button onClick={handleSave} disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "SAVE & UPDATE"
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
