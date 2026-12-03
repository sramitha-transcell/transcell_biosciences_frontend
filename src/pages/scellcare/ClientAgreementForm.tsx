import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Save, Eye, Mail, LifeBuoy } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { SignaturePad } from "@/components/SignaturePad";
import { toast } from "sonner";
import consentBg from "@/assets/consent-form-bg.jpg";
import authorizedSignatureImg from "@/assets/Authorized Signature.png";
import roundSealImg from "@/assets/Round_Seal.png";
import { AddressInput } from "@/components/AddressInput";
import { AddressDisplay } from "@/components/AddressDisplay";
import { Address } from "@/services/types/scellcare";
// Switched to Redux thunks for API calls; remove direct api import
import { useState as useStateHook } from "react";
import { useDispatch } from "react-redux";
import { updateScellcareLead, getScellcareLead } from "@/redux/Action/action";
import type { AppDispatch } from "@/redux/store";
import { uploadBase64, generateClientAgreementPDF } from "@/services/api/fileUpload";

export default function ClientAgreementForm() {
  const getTodayYMD = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch<AppDispatch>();
  const [isSubmitting, setIsSubmitting] = useStateHook(false);
  const [isSavingDraft, setIsSavingDraft] = useStateHook(false);
  
  // Image preview modal state
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [showImagePreview, setShowImagePreview] = useState(false);

  // Agreement Date
  const [agreementDate, setAgreementDate] = useState(getTodayYMD());

  // Client Party Information
  const [clientPartyInfo, setClientPartyInfo] = useState({
    clientTitle: "", // Mrs./Mr.
    clientFullName: "",
    relationTitle: "", // Wife of/Son of
    relationName: "",
    residence: "",
    city: "",
    state: "",
  });

  // Mother's Information
  const [motherData, setMotherData] = useState<{
    clientName: string;
    surname: string;
    edd: string;
    occupation: string;
    telephoneRes: string;
    workPhone: string;
    cellPhone1: string;
    cellPhone2: string;
    email1: string;
    email2: string;
    scheduledCesarean: string;
    multipleBirths: string;
    multipleBirthsSpecify: string;
    permanentAddress: Address | {};
  }>({
    clientName: "",
    surname: "",
    edd: "",
    occupation: "",
    telephoneRes: "",
    workPhone: "",
    cellPhone1: "",
    cellPhone2: "",
    email1: "",
    email2: "",
    scheduledCesarean: "",
    multipleBirths: "",
    multipleBirthsSpecify: "",
    permanentAddress: {},
  });

  // Father's Information
  const [fatherData, setFatherData] = useState({
    firstName: "",
    middleName: "",
    surname: "",
    occupation: "",
    telephoneRes: "",
    workPhone: "",
    cellPhone: "",
    email1: "",
    email2: "",
  });

  // Delivery Information
  const [deliveryData, setDeliveryData] = useState({
    hospitalName: "",
    hospitalLocation: "",
    contactNo: "",
    doctorName: "",
    doctorPhone: "",
  });

  // Health Questionnaire - Complete from PDF
  const [healthAnswers, setHealthAnswers] = useState({
    // Section 1
    feelingHealthyToday: "",
    // Section A - HAVE YOU
    complicationsThisPregnancy: "",
    complicationsOtherPregnancy: "",
    priorHealthIssues: "",
    maternalMedications: "",
    donorConception: "",
    previousCordBloodAttempt: "",
    // Section B - HAVE YOU EVER
    receivedGrowthHormones: "",
    awareOfCordStemCell: "",
    bloodDisorder: "",
    seizures: "",
    malariaRabies: "",
    bloodDonorRefused: "",
    infectionsOrSurgery: "",
    hepatitisJaundice: "",
    hlaTyped: "",
    hivTest: "",
    aidsComplications: "",
  });

  const [explanations, setExplanations] = useState("");
  
  // Mother signature details
  const [motherName, setMotherName] = useState("");
  const [motherSignature, setMotherSignature] = useState("");
  const [motherSignatureDate, setMotherSignatureDate] = useState(getTodayYMD());
  
  // Father signature details
  const [fatherName, setFatherName] = useState("");
  const [fatherSignature, setFatherSignature] = useState<string>("");
  const [fatherSignatureDate, setFatherSignatureDate] = useState(getTodayYMD());

  // Authorized signature (Transcell)
  const authorizedPersonName = "Dr.Syeda Saba Hashmiya, MD";
  const authorizedPersonDesignation = "Medical Director";
  const [authorizedPersonSignature, setAuthorizedPersonSignature] = useState<string>("");
  // Earlier behavior (always auto-set to current date):
  // const authorizedPersonSignatureDate = getTodayYMD();
  const [authorizedPersonSignatureDate, setAuthorizedPersonSignatureDate] = useState(getTodayYMD());

  // Client party signature (mother or father, whichever is uploaded)
  const [clientPartyName, setClientPartyName] = useState<string>("");
  const [clientPartySignature, setClientPartySignature] = useState<string>("");
  // Earlier behavior (always auto-set to current date):
  // const clientPartySignatureDate = getTodayYMD();
  const [clientPartySignatureDate, setClientPartySignatureDate] = useState(getTodayYMD());

  const { state: sidebarState } = useSidebar();
  const sidebarWidth = sidebarState === 'expanded' ? '16rem' : '3rem';

  const userRole = useMemo(() => {
    try {
      const storedUser = localStorage.getItem("auth_user") || sessionStorage.getItem("auth_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        return parsedUser?.role as string | undefined;
      }
    } catch {
      /* ignore */
    }
    return undefined;
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [id]);

  // Fetch and populate existing data
  useEffect(() => {
    const fetchLeadData = async () => {
      if (!id) return;
      
      try {
        const response = await (dispatch(getScellcareLead(id)) as any);
        const leadData = response.data;

        const isLeadUser = userRole === "SCELLCARE_LEAD";

        const agreementComplete = (() => {
          if (!leadData.agreement_date) return false;

          const client = leadData.agreement_client_party || {};
          const mother = leadData.agreement_mother_details || {};
          const father = leadData.agreement_father_details || {};
          const delivery = leadData.agreement_delivery_details || {};
          const health = leadData.agreement_health_questionnaire || {};
          const signatures = leadData.agreement_signatures || {};

          // Required fields for each section
          const requiredClient = [
            "client_full_name",
            "client_title",
            "relation_name",
            "relation_title",
            "residence",
            "city",
            "state",
          ];
          const requiredMother = [
            "client_name",
            "surname",
            "expected_delivery_date",
            "occupation",
            "cell_phone_1",
            "email_1",
            "scheduled_cesarean",
            "multiple_births",
            "permanent_address",
          ];
          const requiredFather = [
            "first_name",
            "surname",
            "occupation",
            "cell_phone",
            "email_1",
          ];
          const requiredDelivery = [
            "hospital_name",
            "hospital_location",
            "contact_no",
          ];
          const requiredHealth = [
            "feeling_healthy_today",
            "complications_this_pregnancy",
            "complications_other_pregnancy",
            "prior_health_issues",
            "maternal_medications",
            "donor_conception",
            "previous_cord_blood_attempt",
            "received_growth_hormones",
            "aware_of_cord_stem_cell",
            "blood_disorder",
            "seizures",
            "malaria_rabies",
            "blood_donor_refused",
            "infections_or_surgery",
            "hepatitis_jaundice",
            "hla_typed",
            "hiv_test",
            "aids_complications",
          ];
          const requiredSignatures = [
            "mother_name",
            "mother_signature",
            "mother_signature_date",
            "father_name",
            "father_signature",
            "father_signature_date",
          ];

          const clientComplete = requiredClient.every(field => !!client[field] && String(client[field]).trim() !== '');
          
          const motherComplete = requiredMother.every(field => {
            if (field === 'permanent_address') {
              const permAddr = mother[field];
              if (!permAddr || typeof permAddr !== 'object' || Object.keys(permAddr).length === 0) return false;
              return Object.values(permAddr).every((v: any) => v && String(v).trim() !== '');
            }
            return !!mother[field] && String(mother[field]).trim() !== '';
          });
          
          const fatherComplete = requiredFather.every(field => !!father[field] && String(father[field]).trim() !== '');
          const deliveryComplete = requiredDelivery.every(field => !!delivery[field] && String(delivery[field]).trim() !== '');
          const healthComplete = requiredHealth.every(field => !!health[field] && String(health[field]).trim() !== '');
          const signaturesComplete = requiredSignatures.every(field => !!signatures[field] && String(signatures[field]).trim() !== '');

          return clientComplete && motherComplete && fatherComplete && deliveryComplete && healthComplete && signaturesComplete;
        })();

        if (isLeadUser && agreementComplete) {
          toast.info("This agreement has already been submitted. Only an administrator can make changes.");
          navigate(`/scellcare/workflow/${id}`);
          return;
        }

        // Prefill from base lead data when agreement fields are not yet saved
        // Mother basic details
        setMotherData((prev) => ({
          ...prev,
          clientName: leadData.mother_name || prev.clientName,
          edd: leadData.delivery_due_date || prev.edd,
          cellPhone1: leadData.mobile_number || prev.cellPhone1,
          email1: leadData.email || prev.email1,
          permanentAddress: leadData.address && Object.keys(leadData.address).length > 0 ? {
            street_no: leadData.address.street_no || "",
            block: leadData.address.block || "",
            area: leadData.address.area || "",
            city: leadData.address.city || "",
            state: leadData.address.state || "",
            pincode: leadData.address.postal_code || "",
          } : prev.permanentAddress,
        }));

        // Father basic details
        setFatherData((prev) => ({
          ...prev,
          firstName: leadData.father_name || prev.firstName,
          cellPhone: leadData.mobile_number || prev.cellPhone,
          email1: leadData.email || prev.email1,
        }));

        // Delivery / hospital information
        setDeliveryData((prev) => ({
          ...prev,
          hospitalName: leadData.hospital_info?.name || prev.hospitalName,
          hospitalLocation: leadData.hospital_info?.address || prev.hospitalLocation,
          contactNo: leadData.hospital_info?.phone || prev.contactNo,
        }));

        // Client party info – use mother & father + address as defaults
        setClientPartyInfo((prev) => ({
          ...prev,
          clientFullName: leadData.mother_name || prev.clientFullName,
          relationName: leadData.father_name || prev.relationName,
          residence: leadData.address?.full_address || prev.residence,
          city: leadData.address?.city || prev.city,
          state: leadData.address?.state || prev.state,
        }));

        // Agreement date – prefer saved value, else default to today's date (non-editable)
        if (leadData.agreement_date) {
          setAgreementDate(leadData.agreement_date);
        } else {
          setAgreementDate(getTodayYMD());
        }

        // Populate agreement-specific client party information (overrides defaults)
        if (leadData.agreement_client_party) {
          setClientPartyInfo({
            clientTitle: leadData.agreement_client_party.client_title || "",
            clientFullName: leadData.agreement_client_party.client_full_name || "",
            relationTitle: leadData.agreement_client_party.relation_title || "",
            relationName: leadData.agreement_client_party.relation_name || "",
            residence: leadData.agreement_client_party.residence || "",
            city: leadData.agreement_client_party.city || "",
            state: leadData.agreement_client_party.state || "",
          });
        }

        // Populate mother's information from saved agreement (overrides defaults)
        if (leadData.agreement_mother_details) {
          // Use saved permanent address if exists, otherwise fall back to lead address
          let permanentAddress = {};
          if (leadData.agreement_mother_details.permanent_address && Object.keys(leadData.agreement_mother_details.permanent_address).length > 0) {
            permanentAddress = {
              street_no: leadData.agreement_mother_details.permanent_address?.street_no || "",
              block: leadData.agreement_mother_details.permanent_address?.block || "",
              area: leadData.agreement_mother_details.permanent_address?.area || "",
              city: leadData.agreement_mother_details.permanent_address?.city || leadData.agreement_mother_details.city || "",
              state: leadData.agreement_mother_details.permanent_address?.state || leadData.agreement_mother_details.state || "",
              pincode: leadData.agreement_mother_details.permanent_address?.pincode || leadData.agreement_mother_details.postal_code || ""
            };
          } else if (leadData.address && Object.keys(leadData.address).length > 0) {
            // Fall back to lead address if saved permanent address doesn't exist
            permanentAddress = {
              street_no: leadData.address.street_no || "",
              block: leadData.address.block || "",
              area: leadData.address.area || "",
              city: leadData.address.city || "",
              state: leadData.address.state || "",
              pincode: leadData.address.pincode || "",
            };
          }
          
          setMotherData({
            clientName: leadData.agreement_mother_details.client_name || "",
            surname: leadData.agreement_mother_details.surname || "",
            edd: leadData.agreement_mother_details.expected_delivery_date || "",
            occupation: leadData.agreement_mother_details.occupation || "",
            telephoneRes: leadData.agreement_mother_details.telephone_res || "",
            workPhone: leadData.agreement_mother_details.work_phone || "",
            cellPhone1: leadData.agreement_mother_details.cell_phone_1 || "",
            cellPhone2: leadData.agreement_mother_details.cell_phone_2 || "",
            email1: leadData.agreement_mother_details.email_1 || "",
            email2: leadData.agreement_mother_details.email_2 || "",
            scheduledCesarean: leadData.agreement_mother_details.scheduled_cesarean || "",
            multipleBirths: leadData.agreement_mother_details.multiple_births || "",
            multipleBirthsSpecify: leadData.agreement_mother_details.multiple_births_specify || "",
            permanentAddress: permanentAddress,
          });
        }

        // Populate father's information from saved agreement (overrides defaults)
        if (leadData.agreement_father_details) {
          setFatherData({
            firstName: leadData.agreement_father_details.first_name || "",
            middleName: leadData.agreement_father_details.middle_name || "",
            surname: leadData.agreement_father_details.surname || "",
            occupation: leadData.agreement_father_details.occupation || "",
            telephoneRes: leadData.agreement_father_details.telephone_res || "",
            workPhone: leadData.agreement_father_details.work_phone || "",
            cellPhone: leadData.agreement_father_details.cell_phone || "",
            email1: leadData.agreement_father_details.email_1 || "",
            email2: leadData.agreement_father_details.email_2 || "",
          });
        }

        // Populate delivery information from saved agreement (overrides defaults)
        if (leadData.agreement_delivery_details) {
          setDeliveryData({
            hospitalName: leadData.agreement_delivery_details.hospital_name || "",
            hospitalLocation: leadData.agreement_delivery_details.hospital_location || "",
            contactNo: leadData.agreement_delivery_details.contact_no || "",
            doctorName: leadData.agreement_delivery_details.doctor_name || "",
            doctorPhone: leadData.agreement_delivery_details.doctor_phone || "",
          });
        }
        
        // Populate health questionnaire
        if (leadData.agreement_health_questionnaire) {
          setHealthAnswers({
            feelingHealthyToday: leadData.agreement_health_questionnaire.feeling_healthy_today || "",
            complicationsThisPregnancy: leadData.agreement_health_questionnaire.complications_this_pregnancy || "",
            complicationsOtherPregnancy: leadData.agreement_health_questionnaire.complications_other_pregnancy || "",
            priorHealthIssues: leadData.agreement_health_questionnaire.prior_health_issues || "",
            maternalMedications: leadData.agreement_health_questionnaire.maternal_medications || "",
            donorConception: leadData.agreement_health_questionnaire.donor_conception || "",
            previousCordBloodAttempt: leadData.agreement_health_questionnaire.previous_cord_blood_attempt || "",
            receivedGrowthHormones: leadData.agreement_health_questionnaire.received_growth_hormones || "",
            awareOfCordStemCell: leadData.agreement_health_questionnaire.aware_of_cord_stem_cell || "",
            bloodDisorder: leadData.agreement_health_questionnaire.blood_disorder || "",
            seizures: leadData.agreement_health_questionnaire.seizures || "",
            malariaRabies: leadData.agreement_health_questionnaire.malaria_rabies || "",
            bloodDonorRefused: leadData.agreement_health_questionnaire.blood_donor_refused || "",
            infectionsOrSurgery: leadData.agreement_health_questionnaire.infections_or_surgery || "",
            hepatitisJaundice: leadData.agreement_health_questionnaire.hepatitis_jaundice || "",
            hlaTyped: leadData.agreement_health_questionnaire.hla_typed || "",
            hivTest: leadData.agreement_health_questionnaire.hiv_test || "",
            aidsComplications: leadData.agreement_health_questionnaire.aids_complications || "",
          });
          setExplanations(leadData.agreement_health_questionnaire.explanations || "");
        }
        
        // Populate signatures
        if (leadData.agreement_signatures) {
          setMotherName(leadData.agreement_signatures.mother_name || leadData.mother_name || "");
          setMotherSignature(leadData.agreement_signatures.mother_signature || "");
          setMotherSignatureDate(leadData.agreement_signatures.mother_signature_date || getTodayYMD());
          setFatherName(leadData.agreement_signatures.father_name || leadData.father_name || "");
          setFatherSignature(leadData.agreement_signatures.father_signature || "");
          setFatherSignatureDate(leadData.agreement_signatures.father_signature_date || getTodayYMD());
          setAuthorizedPersonSignatureDate(leadData.agreement_signatures.authorized_person_signature_date || getTodayYMD());
          setClientPartySignatureDate(leadData.agreement_signatures.client_party_signature_date || getTodayYMD());
          if (leadData.agreement_signatures.authorized_person_signature) {
            setAuthorizedPersonSignature(leadData.agreement_signatures.authorized_person_signature);
          }
          if (leadData.agreement_signatures.client_party_signature) {
            setClientPartySignature(leadData.agreement_signatures.client_party_signature);
            setClientPartyName(leadData.agreement_signatures.client_party_name || "");
          }
        } else {
          // Prepopulate signature names from lead data if agreement signatures don't exist
          setMotherName(leadData.mother_name || "");
          setFatherName(leadData.father_name || "");
        }
        
      } catch (error: any) {
        console.error("Failed to fetch lead data:", error);
        toast.error("Failed to load agreement data");
      }
    };
    
    fetchLeadData();
  }, [id, dispatch, navigate, userRole]);

  // Upload authorized signature image on mount if not already set
  useEffect(() => {
    if (!id || authorizedPersonSignature) return;
    const run = async () => {
      try {
        const res = await fetch(authorizedSignatureImg);
        const blob = await res.blob();
        const base64 = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onloadend = () => resolve(r.result as string);
          r.onerror = reject;
          r.readAsDataURL(blob);
        });
        const url = await uploadBase64(base64, `authorized_signature_${id}`, "scellcare_signatures");
        setAuthorizedPersonSignature(url);
      } catch (e) {
        console.error("Upload authorized signature:", e);
      }
    };
    run();
  }, [id, authorizedPersonSignature]);

  // Keep client party signature in sync with mother/father (prefer mother)
  useEffect(() => {
    if (motherSignature) {
      setClientPartySignature(motherSignature);
      setClientPartyName(motherName);
    } else if (fatherSignature) {
      setClientPartySignature(fatherSignature);
      setClientPartyName(fatherName);
    }
  }, [motherSignature, fatherSignature, motherName, fatherName]);

  const buildAgreementPayload = (overrides: {
    motherSignature?: string;
    fatherSignature?: string;
    authorizedSignature?: string;
    clientPartySignature?: string;
    clientPartyName?: string;
  } = {}) => {
    const motherSignatureValue = overrides.motherSignature ?? motherSignature;
    const fatherSignatureValue = overrides.fatherSignature ?? fatherSignature;
    const authorizedSignatureValue = overrides.authorizedSignature ?? authorizedPersonSignature;
    const clientPartySig = overrides.clientPartySignature ?? clientPartySignature;
    const clientPartyNameValue = overrides.clientPartyName ?? clientPartyName;
    const displayClientName = clientPartySig ? (clientPartyNameValue || (motherSignatureValue ? motherName : fatherName) || "") : "";

    return {
      agreement_date: agreementDate || undefined,
      agreement_client_party: {
        client_title: clientPartyInfo.clientTitle || undefined,
        client_full_name: clientPartyInfo.clientFullName || undefined,
        relation_title: clientPartyInfo.relationTitle || undefined,
        relation_name: clientPartyInfo.relationName || undefined,
        residence: clientPartyInfo.residence || undefined,
        city: clientPartyInfo.city || undefined,
        state: clientPartyInfo.state || undefined,
      },
      agreement_mother_details: {
        client_name: motherData.clientName || undefined,
        surname: motherData.surname || undefined,
        expected_delivery_date: motherData.edd || undefined,
        occupation: motherData.occupation || undefined,
        telephone_res: motherData.telephoneRes || undefined,
        work_phone: motherData.workPhone || undefined,
        cell_phone_1: motherData.cellPhone1 || undefined,
        cell_phone_2: motherData.cellPhone2 || undefined,
        email_1: motherData.email1 || undefined,
        email_2: motherData.email2 || undefined,
        scheduled_cesarean: motherData.scheduledCesarean || undefined,
        multiple_births: motherData.multipleBirths || undefined,
        multiple_births_specify: motherData.multipleBirthsSpecify || undefined,
        permanent_address: motherData.permanentAddress && Object.keys(motherData.permanentAddress).length > 0 ? motherData.permanentAddress as any : undefined,
      },
      agreement_father_details: {
        first_name: fatherData.firstName || undefined,
        middle_name: fatherData.middleName || undefined,
        surname: fatherData.surname || undefined,
        occupation: fatherData.occupation || undefined,
        telephone_res: fatherData.telephoneRes || undefined,
        work_phone: fatherData.workPhone || undefined,
        cell_phone: fatherData.cellPhone || undefined,
        email_1: fatherData.email1 || undefined,
        email_2: fatherData.email2 || undefined,
      },
      agreement_delivery_details: {
        hospital_name: deliveryData.hospitalName || undefined,
        hospital_location: deliveryData.hospitalLocation || undefined,
        contact_no: deliveryData.contactNo || undefined,
        doctor_name: deliveryData.doctorName || undefined,
        doctor_phone: deliveryData.doctorPhone || undefined,
      },
      agreement_health_questionnaire: {
        feeling_healthy_today: healthAnswers.feelingHealthyToday || undefined,
        complications_this_pregnancy: healthAnswers.complicationsThisPregnancy || undefined,
        complications_other_pregnancy: healthAnswers.complicationsOtherPregnancy || undefined,
        prior_health_issues: healthAnswers.priorHealthIssues || undefined,
        maternal_medications: healthAnswers.maternalMedications || undefined,
        donor_conception: healthAnswers.donorConception || undefined,
        previous_cord_blood_attempt: healthAnswers.previousCordBloodAttempt || undefined,
        received_growth_hormones: healthAnswers.receivedGrowthHormones || undefined,
        aware_of_cord_stem_cell: healthAnswers.awareOfCordStemCell || undefined,
        blood_disorder: healthAnswers.bloodDisorder || undefined,
        seizures: healthAnswers.seizures || undefined,
        malaria_rabies: healthAnswers.malariaRabies || undefined,
        blood_donor_refused: healthAnswers.bloodDonorRefused || undefined,
        infections_or_surgery: healthAnswers.infectionsOrSurgery || undefined,
        hepatitis_jaundice: healthAnswers.hepatitisJaundice || undefined,
        hla_typed: healthAnswers.hlaTyped || undefined,
        hiv_test: healthAnswers.hivTest || undefined,
        aids_complications: healthAnswers.aidsComplications || undefined,
        explanations: explanations || undefined,
      },
      agreement_signatures: {
        mother_name: motherName || undefined,
        mother_signature: motherSignatureValue || undefined,
        mother_signature_date: motherSignatureDate || undefined,
        father_name: fatherName || undefined,
        father_signature: fatherSignatureValue || undefined,
        father_signature_date: fatherSignatureDate || undefined,
        authorized_person_name: authorizedPersonName || undefined,
        authorized_person_designation: authorizedPersonDesignation || undefined,
        authorized_person_signature: authorizedSignatureValue || undefined,
        // Earlier behavior (always auto-set to current date):
        // authorized_person_signature_date: getTodayYMD(),
        authorized_person_signature_date: authorizedPersonSignatureDate || undefined,
        client_party_name: displayClientName || undefined,
        client_party_signature: clientPartySig || undefined,
        // Earlier behavior (always auto-set to current date):
        // client_party_signature_date: getTodayYMD(),
        client_party_signature_date: clientPartySignatureDate || undefined,
      },
    };
  };

  // Handle save draft
  const handleSaveDraft = async () => {
    if (!id || isSavingDraft) {
      return;
    }
    setIsSavingDraft(true);
    try {
      // Ensure signatures are stored as uploaded URLs (not base64) for draft saves
      let motherSignatureLink = motherSignature;
      let fatherSignatureLink = fatherSignature;

      const needsUpload =
        (motherSignatureLink && motherSignatureLink.startsWith("data:")) ||
        (fatherSignatureLink && fatherSignatureLink.startsWith("data:"));

      if (needsUpload) {
        toast.info("Uploading signatures...");
      }

      if (motherSignatureLink && motherSignatureLink.startsWith("data:")) {
        motherSignatureLink = await uploadBase64(
          motherSignatureLink,
          `mother_signature_${id}`,
          "scellcare_signatures"
        );
        // Persist the URL in state so subsequent saves don't re-upload
        setMotherSignature(motherSignatureLink);
      }

      if (fatherSignatureLink && fatherSignatureLink.startsWith("data:")) {
        fatherSignatureLink = await uploadBase64(
          fatherSignatureLink,
          `father_signature_${id}`,
          "scellcare_signatures"
        );
        // Persist the URL in state so subsequent saves don't re-upload
        setFatherSignature(fatherSignatureLink);
      }


      let authorizedLink = authorizedPersonSignature;
      if (!authorizedLink) {
        const res = await fetch(authorizedSignatureImg);
        const blob = await res.blob();
        const base64 = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onloadend = () => resolve(r.result as string);
          r.onerror = reject;
          r.readAsDataURL(blob);
        });
        authorizedLink = await uploadBase64(base64, `authorized_signature_${id}`, "scellcare_signatures");
        setAuthorizedPersonSignature(authorizedLink);
      }

      const clientSig = motherSignatureLink || fatherSignatureLink;
      const clientName = motherSignatureLink ? motherName : fatherName;

      const draftData = {
        motherData,
        fatherData,
        healthAnswers,
        explanations,
        motherName,
        motherSignatureDate,
        fatherName,
        fatherSignatureDate,
        motherSignature: motherSignatureLink,
        fatherSignature: fatherSignatureLink,
        agreementDate,
        clientPartyInfo,
        deliveryData,
        consentAcknowledgements,
        lastSaved: new Date().toISOString(),
      };
      localStorage.setItem(`clientAgreementDraft_${id}`, JSON.stringify(draftData));

      await (dispatch(
        updateScellcareLead(
          id,
          buildAgreementPayload({
            motherSignature: motherSignatureLink,
            fatherSignature: fatherSignatureLink,
            authorizedSignature: authorizedLink,
            clientPartySignature: clientSig,
            clientPartyName: clientName,
          })
        )
      ) as any);
      toast.success("Draft saved successfully");
    } catch (error: any) {
      console.error("Failed to save draft:", error);
      toast.error(error?.message || "Failed to save draft");
    } finally {
      setIsSavingDraft(false);
    }
  };

  // Informed Consent Acknowledgements
  const [consentAcknowledgements, setConsentAcknowledgements] = useState({
    understandStorage: false,
    understandFutureDiseaseUncertain: false,
    consentMaternalBlood: false,
    understandIneligibilityRisk: false,
    understandNoGuarantee: false,
    understandNoDiscomfort: false,
    understandKitReturn: false,
    understandSampleRejection: false,
    understandPhysicianDecision: false,
    understandRightsToSample: false,
    agreeToPayFees: false,
    understandLimitedLiability: false,
    agreeToTerms: false,
  });

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Validation functions
  const validateEmail = (email: string) => {
    if (!email) return false; // Handle empty string
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string) => {
    if (!phone) return false; // Handle empty string
    // Extract only digits
    const digitsOnly = phone.replace(/\D/g, '');
    // Check if exactly 10 digits
    return digitsOnly.length === 10 && /^\d{10}$/.test(digitsOnly);
  };

  const handleMotherSignatureSave = (dataUrl: string) => {
    setMotherSignature(dataUrl);
    if (errors.motherSignature) setErrors({ ...errors, motherSignature: "" });
  };

  const handleFatherSignatureSave = (dataUrl: string) => {
    setFatherSignature(dataUrl);
    if (errors.fatherSignature) setErrors({ ...errors, fatherSignature: "" });
  };

  // Helper function to update consent state
  const handleConsentChange = (key: keyof typeof consentAcknowledgements, checked: boolean) => {
    setConsentAcknowledgements(prev => ({ ...prev, [key]: checked }));
    if (errors.consentAcknowledgements) setErrors({ ...errors, consentAcknowledgements: "" });
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    const newErrors: Record<string, string> = {};

    // Agreement Date
    if (!agreementDate) {
      newErrors.agreementDate = "Agreement date is required";
    }

    // Client Party Information
    if (!clientPartyInfo.clientTitle.trim()) {
      newErrors.clientTitle = "Client title is required";
    }
    if (!clientPartyInfo.clientFullName.trim()) {
      newErrors.clientFullName = "Client full name is required";
    } else if (clientPartyInfo.clientFullName.length > 100) {
      newErrors.clientFullName = "Client full name must be 100 characters or less";
    }
    if (!clientPartyInfo.relationTitle.trim()) {
      newErrors.relationTitle = "Relation title is required";
    }
    if (!clientPartyInfo.relationName.trim()) {
      newErrors.relationName = "Relation name is required";
    } else if (clientPartyInfo.relationName.length > 100) {
      newErrors.relationName = "Relation name must be 100 characters or less";
    }
    if (!clientPartyInfo.residence.trim()) {
      newErrors.clientResidence = "Residence is required";
    }
    if (!clientPartyInfo.city.trim()) {
      newErrors.clientCity = "City is required";
    }
    if (!clientPartyInfo.state.trim()) {
      newErrors.clientState = "State is required";
    }

    // Mother's Information
    if (!motherData.clientName.trim()) {
      newErrors.motherClientName = "Mother client name is required";
    } else if (motherData.clientName.length > 100) {
      newErrors.motherClientName = "Name must be 100 characters or less";
    }
    if (!motherData.surname.trim()) {
      newErrors.motherSurname = "Mother surname is required";
    } else if (motherData.surname.length > 100) {
      newErrors.motherSurname = "Surname must be 100 characters or less";
    }
    if (!motherData.edd) {
      newErrors.motherEdd = "Expected date of delivery is required";
    }
    if (!motherData.occupation.trim()) {
      newErrors.motherOccupation = "Occupation is required";
    }
    if (!motherData.cellPhone1.trim()) {
      newErrors.motherCellPhone1 = "Cell phone 1 is required";
    } else if (!validatePhone(motherData.cellPhone1)) {
      newErrors.motherCellPhone1 = "Phone number must be exactly 10 digits";
    }
    if (motherData.cellPhone2 && !validatePhone(motherData.cellPhone2)) {
      newErrors.motherCellPhone2 = "Phone number must be exactly 10 digits";
    }
    if (!motherData.email1.trim()) {
      newErrors.motherEmail1 = "Email 1 is required";
    } else if (!validateEmail(motherData.email1)) {
      newErrors.motherEmail1 = "Invalid email address";
    }
    if (motherData.email2 && !validateEmail(motherData.email2)) {
      newErrors.motherEmail2 = "Invalid email address";
    }
    if (!motherData.scheduledCesarean) {
      newErrors.motherScheduledCesarean = "This field is required";
    }
    if (!motherData.multipleBirths) {
      newErrors.motherMultipleBirths = "This field is required";
    }
    if (!motherData.permanentAddress || !Object.keys(motherData.permanentAddress).length) {
      newErrors.motherPermanentAddress = "Permanent mailing address is required";
    } else {
      // Check ALL fields in permanent address using superior validation
      const permAddr = motherData.permanentAddress as any;
      
      // Check that ALL fields are filled (not empty and not just whitespace)
      const allPermFieldsFilled = Object.values(permAddr).every((v: any) => v && (v as string).trim() !== '');
      if (!allPermFieldsFilled) {
        newErrors.motherPermanentAddress = "Permanent address is required (all fields must be filled).";
      } else if (!/^\d{6}$/.test(permAddr.pincode || '')) {
        newErrors.motherPermanentAddress = "Pincode must be 6 digits in permanent address.";
      }
    }
    
    // Father's Information
    if (!fatherData.firstName.trim()) {
      newErrors.fatherFirstName = "Father first name is required";
    } else if (fatherData.firstName.length > 100) {
      newErrors.fatherFirstName = "First name must be 100 characters or less";
    }
    if (fatherData.middleName.length > 100) {
      newErrors.fatherMiddleName = "Middle name must be 100 characters or less";
    }
    if (!fatherData.surname.trim()) {
      newErrors.fatherSurname = "Father surname is required";
    } else if (fatherData.surname.length > 100) {
      newErrors.fatherSurname = "Surname must be 100 characters or less";
    }
    if (!fatherData.occupation.trim()) {
      newErrors.fatherOccupation = "Father occupation is required";
    }
    if (!fatherData.cellPhone.trim()) {
      newErrors.fatherCellPhone = "Father cell phone is required";
    } else if (!validatePhone(fatherData.cellPhone)) {
      newErrors.fatherCellPhone = "Phone number must be exactly 10 digits";
    }
    if (!fatherData.email1.trim()) {
      newErrors.fatherEmail1 = "Father email 1 is required";
    } else if (!validateEmail(fatherData.email1)) {
      newErrors.fatherEmail1 = "Invalid email address";
    }
    if (fatherData.email2 && !validateEmail(fatherData.email2)) {
      newErrors.fatherEmail2 = "Invalid email address";
    }

    // Delivery Information
    if (!deliveryData.hospitalName.trim()) {
      newErrors.hospitalName = "Hospital name is required";
    }
    if (!deliveryData.hospitalLocation.trim()) {
      newErrors.hospitalLocation = "Hospital location is required";
    }
    if (!deliveryData.contactNo.trim()) {
      newErrors.hospitalContactNo = "Hospital contact number is required";
    } else if (!validatePhone(deliveryData.contactNo)) {
      newErrors.hospitalContactNo = "Phone number must be exactly 10 digits";
    }

    // Health Questionnaire - All required
    if (!healthAnswers.feelingHealthyToday) {
      newErrors.feelingHealthyToday = "This field is required";
    }
    if (!healthAnswers.complicationsThisPregnancy) {
      newErrors.complicationsThisPregnancy = "This field is required";
    }
    if (!healthAnswers.complicationsOtherPregnancy) {
      newErrors.complicationsOtherPregnancy = "This field is required";
    }
    if (!healthAnswers.priorHealthIssues) {
      newErrors.priorHealthIssues = "This field is required";
    }
    if (!healthAnswers.maternalMedications) {
      newErrors.maternalMedications = "This field is required";
    }
    if (!healthAnswers.donorConception) {
      newErrors.donorConception = "This field is required";
    }
    if (!healthAnswers.previousCordBloodAttempt) {
      newErrors.previousCordBloodAttempt = "This field is required";
    }
    if (!healthAnswers.receivedGrowthHormones) {
      newErrors.receivedGrowthHormones = "This field is required";
    }
    if (!healthAnswers.awareOfCordStemCell) {
      newErrors.awareOfCordStemCell = "This field is required";
    }
    if (!healthAnswers.bloodDisorder) {
      newErrors.bloodDisorder = "This field is required";
    }
    if (!healthAnswers.seizures) {
      newErrors.seizures = "This field is required";
    }
    if (!healthAnswers.malariaRabies) {
      newErrors.malariaRabies = "This field is required";
    }
    if (!healthAnswers.bloodDonorRefused) {
      newErrors.bloodDonorRefused = "This field is required";
    }
    if (!healthAnswers.infectionsOrSurgery) {
      newErrors.infectionsOrSurgery = "This field is required";
    }
    if (!healthAnswers.hepatitisJaundice) {
      newErrors.hepatitisJaundice = "This field is required";
    }
    if (!healthAnswers.hlaTyped) {
      newErrors.hlaTyped = "This field is required";
    }
    if (!healthAnswers.hivTest) {
      newErrors.hivTest = "This field is required";
    }
    if (!healthAnswers.aidsComplications) {
      newErrors.aidsComplications = "This field is required";
    }

    if (explanations.length > 500) {
      newErrors.explanations = "Explanations must be 500 characters or less";
    }

    // Signatures
    if (!motherName.trim()) {
      newErrors.motherName = "Mother name is required";
    } else if (motherName.length > 100) {
      newErrors.motherName = "Mother name must be 100 characters or less";
    }
    if (!motherSignatureDate) {
      newErrors.motherSignatureDate = "Mother signature date is required";
    }
    if (!motherSignature) {
      newErrors.motherSignature = "Mother signature is required";
    }

    if (!fatherName.trim()) {
      newErrors.fatherName = "Father name is required";
    } else if (fatherName.length > 100) {
      newErrors.fatherName = "Father name must be 100 characters or less";
    }
    if (!fatherSignatureDate) {
      newErrors.fatherSignatureDate = "Father signature date is required";
    }
    if (!fatherSignature) {
      newErrors.fatherSignature = "Father signature is required";
    }

    // Informed Consent Acknowledgements
    // const allConsentsGiven = Object.values(consentAcknowledgements).every(Boolean);
    // if (!allConsentsGiven) {
    //   newErrors.consentAcknowledgements = "You must agree to all points in the Informed Consent section.";
    // }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fill in all required fields correctly");
      
      // Find the first error and scroll to it
      const firstErrorKey = Object.keys(newErrors)[0];
      const errorElement = document.getElementById(firstErrorKey) || document.getElementsByName(firstErrorKey)[0];
      if (errorElement) {
        errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload signatures to file storage
      toast.info("Uploading signatures...");
      let motherSignatureLink = motherSignature;
      let fatherSignatureLink = fatherSignature;

      console.log("Mother signature:", motherSignature);
      console.log("Father signature:", fatherSignature);
      
      if (motherSignature && motherSignature.startsWith('data:')) {
        motherSignatureLink = await uploadBase64(motherSignature, `mother_signature_${id}`, 'scellcare_signatures');
      }else if (motherSignature && motherSignature.startsWith('http')) {
        motherSignatureLink = motherSignature;
      }
      
      if (fatherSignature && fatherSignature.startsWith('data:')) {
        fatherSignatureLink = await uploadBase64(fatherSignature, `father_signature_${id}`, 'scellcare_signatures');
      }else if (fatherSignature && fatherSignature.startsWith('http')) {
        fatherSignatureLink = fatherSignature;
      }

      let authorizedLink = authorizedPersonSignature;
      if (!authorizedLink || authorizedLink === authorizedSignatureImg) {
        const res = await fetch(authorizedSignatureImg);
        const blob = await res.blob();
        const base64 = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onloadend = () => resolve(r.result as string);
          r.onerror = reject;
          r.readAsDataURL(blob);
        });
        authorizedLink = await uploadBase64(base64, `authorized_signature_${id}`, "scellcare_signatures");
        setAuthorizedPersonSignature(authorizedLink);
      }

      const clientSig = motherSignatureLink || fatherSignatureLink;
      const clientName = motherSignatureLink ? motherName : fatherName;
      
      const agreementData = buildAgreementPayload({
        motherSignature: motherSignatureLink,
        fatherSignature: fatherSignatureLink,
        authorizedSignature: authorizedLink,
        clientPartySignature: clientSig,
        clientPartyName: clientName,
      });

      const response = await (dispatch(updateScellcareLead(id!, agreementData)) as any);

      toast.success("Client Agreement saved successfully");
      
      // PDF will be generated when proceeding to paramedic assignment
      
      // Navigate back to workflow at the Documents section - after saving agreement, go to Documents section
      // Add a small delay to ensure data is properly saved before navigation
      setTimeout(() => {
        navigate(`/scellcare/workflow/${id}?section=${encodeURIComponent("Documents")}`);
      }, 500);
    } catch (error: any) {
      const errorMessage = error?.message || "Failed to save agreement. Please try again.";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
      {/* Header */}
      <div 
        className="fixed z-30 border-b bg-white transition-all duration-200 ease-in-out"
        style={{
          left: sidebarWidth,
          right: 0,
          top: '64px',
        }}
      >
        <div className="w-full px-2 sm:px-4 py-2 sm:py-3 md:py-4">
          <div className="flex items-center justify-between w-full max-w-[100vw] overflow-hidden gap-2">
            <div className="flex-shrink-0">
              <Button
                variant="ghost"
                onClick={() => navigate(`/scellcare/workflow/${id}`)}
                className="gap-1 sm:gap-2 px-2 sm:px-4 whitespace-nowrap h-8 sm:h-10"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to Workflow</span>
              </Button>
            </div>
            
            <div className="flex-1 min-w-0 px-1 sm:px-2 flex justify-center">
              <h1 className="text-sm sm:text-lg md:text-xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent text-center whitespace-nowrap truncate">
                Client Agreement Form
              </h1>
            </div>
            
            <div className="flex-shrink-0">
              <Button
                variant="outline"
                className="gap-1 sm:gap-2 px-2 sm:px-4 whitespace-nowrap bg-primary disabled:opacity-60 h-8 sm:h-10 text-xs sm:text-sm"
                onClick={handleSaveDraft}
                disabled={isSavingDraft}
              >
                <Save className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                <span className="hidden text-white sm:inline">
                  {isSavingDraft ? "Saving..." : "Save Draft"}
                </span>
              </Button>
            </div>
          </div>
          {userRole === "SCELLCARE_LEAD" && (
            <div className="mt-2 flex justify-end">
              <div className="w-full lg:w-auto lg:min-w-[360px] rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="rounded-full bg-primary/15 p-2">
                    <LifeBuoy className="h-4 w-4 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">Need Help?</p>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      For any further queries please contact{" "}
                      <a href="mailto:bank@tran-scell.com" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
                        <Mail className="h-3.5 w-3.5" />
                        bank@tran-scell.com
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div 
        className="mx-auto w-full min-w-0 max-w-full px-2 sm:px-3 md:px-4 lg:px-6 pt-[122px] sm:pt-[138px] md:pt-[154px] pb-20 sm:pb-8 transition-all duration-200 ease-in-out"
      >
        {/* Header Brand Card */}
        <Card className="mb-4 sm:mb-5 md:mb-7 overflow-hidden border-0 shadow-[0_12px_36px_-20px_rgba(15,23,42,0.55)]">
          <div className="relative overflow-hidden bg-gradient-to-r from-[#0b1730] via-[#14264b] to-[#1a305a] px-3 py-3 sm:px-5 sm:py-4">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.14),transparent_42%),radial-gradient(circle_at_88%_85%,rgba(96,165,250,0.16),transparent_38%)]" />
            <div className="relative flex flex-col items-center gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="w-full sm:w-auto">
                <div className="mx-auto w-fit rounded-xl border border-white/40 bg-white/95 p-2 shadow-[0_8px_22px_-14px_rgba(15,23,42,0.65)] backdrop-blur-sm">
                  <img
                    src={consentBg}
                    alt="Transcell Biosciences"
                    className="h-12 w-auto sm:h-16 md:h-20 object-contain"
                  />
                </div>
              </div>
              <div className="w-full text-center text-white sm:flex-1 sm:text-left sm:pl-4 md:pl-6">
                <h2 className="text-base sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-extrabold tracking-wide leading-tight break-words">
                  TRANSCELL BIOSCIENCES
                </h2>
                <p className="mt-1 text-xs sm:text-sm md:text-base lg:text-lg font-semibold leading-tight text-blue-100">Happy Family</p>
                <p className="text-[10px] sm:text-xs md:text-sm italic leading-tight text-slate-200">health is happiness</p>
                <p className="mt-1 sm:mt-2 text-[10px] sm:text-xs md:text-sm leading-tight text-slate-100">Your 'Trusted' Partner</p>
                <p className="mt-1 inline-flex rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] sm:text-xs font-medium leading-tight text-blue-50">www.transcell.in</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Individual Account Section */}
        <Card className="mb-3 sm:mb-4 md:mb-6 border border-slate-200/70 shadow-[0_10px_30px_-22px_rgba(15,23,42,0.55)]">
          <CardContent className="p-3 sm:p-4 md:p-6 lg:p-8">
            <div className="text-center mb-5 sm:mb-7 md:mb-9">
              <h2 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold mb-1 sm:mb-2 tracking-tight">INDIVIDUAL ACCOUNT</h2>
              <h3 className="text-sm sm:text-base md:text-lg lg:text-xl font-semibold mb-1 sm:mb-2 text-slate-800">
                CLIENT INFORMATION & HEALTH QUESTIONNAIRE
              </h3>
              <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">(ALL INFORMATION IS STRICTLY CONFIDENTIAL)</p>
            </div>

            {/* Wrapper for scrolling the first 4 sections */}
            <div className="overflow-y-auto max-h-[calc(100vh-200px)] sm:max-h-[calc(100vh-250px)] md:max-h-screen pr-1 sm:pr-2 border-b mb-6 sm:mb-8 pb-6 sm:pb-8">
              {/* 1. Mother's Information */}
              <div className="mb-4 sm:mb-6 md:mb-8">
                <h3 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold mb-3 sm:mb-4 md:mb-6 text-primary break-words">
                  1. Mother's Information (Mother of unborn child)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
                  <div>
                    <Label htmlFor="motherClientName">Client Name <span className="text-red-600">*</span></Label>
                    <Input
                      id="motherClientName"
                      value={motherData.clientName}
                      onChange={(e) => {
                        setMotherData({ ...motherData, clientName: e.target.value });
                        if (errors.motherClientName) setErrors({ ...errors, motherClientName: "" });
                      }}
                      maxLength={100}
                      placeholder="Enter client name"
                      className={errors.motherClientName ? "border-red-500" : ""}
                    />
                    {errors.motherClientName && <p className="text-sm text-red-600 mt-1">{errors.motherClientName}</p>}
                  </div>
                  <div>
                    <Label htmlFor="surname">Surname <span className="text-red-600">*</span></Label>
                    <Input
                      id="surname"
                      value={motherData.surname}
                      onChange={(e) => {
                        setMotherData({ ...motherData, surname: e.target.value });
                        if (errors.motherSurname) setErrors({ ...errors, motherSurname: "" });
                      }}
                      maxLength={100}
                      placeholder="Enter surname"
                      className={errors.motherSurname ? "border-red-500" : ""}
                    />
                    {errors.motherSurname && <p className="text-sm text-red-600 mt-1">{errors.motherSurname}</p>}
                  </div>
                  <div>
                    <Label htmlFor="edd">Expected Date of Delivery (EDD) <span className="text-red-600">*</span></Label>
                    <Input
                      id="edd"
                      type="date"
                      value={motherData.edd}
                      onChange={(e) => {
                        setMotherData({ ...motherData, edd: e.target.value });
                        if (errors.motherEdd) setErrors({ ...errors, motherEdd: "" });
                      }}
                      className={errors.motherEdd ? "border-red-500" : ""}
                    />
                    {errors.motherEdd && <p className="text-sm text-red-600 mt-1">{errors.motherEdd}</p>}
                  </div>
                  <div>
                    <Label htmlFor="occupation">Occupation <span className="text-red-600">*</span></Label>
                    <Input
                      id="occupation"
                      value={motherData.occupation}
                      onChange={(e) => {
                        setMotherData({ ...motherData, occupation: e.target.value });
                        if (errors.motherOccupation) setErrors({ ...errors, motherOccupation: "" });
                      }}
                      placeholder="Enter occupation"
                      className={errors.motherOccupation ? "border-red-500" : ""}
                    />
                    {errors.motherOccupation && <p className="text-sm text-red-600 mt-1">{errors.motherOccupation}</p>}
                  </div>
                  <div>
                    <Label htmlFor="telephoneRes">Telephone (Res.)</Label>
                    <Input
                      id="telephoneRes"
                      value={motherData.telephoneRes}
                      onChange={(e) => setMotherData({ ...motherData, telephoneRes: e.target.value })}
                      placeholder="Enter telephone number"
                      maxLength={10}
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                  </div>
                  <div>
                    <Label htmlFor="workPhone">Work Phone</Label>
                    <Input
                      id="workPhone"
                      value={motherData.workPhone}
                      onChange={(e) => setMotherData({ ...motherData, workPhone: e.target.value })}
                      placeholder="Enter work phone"
                      maxLength={10}
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cellPhone1">Cell Phone 1 <span className="text-red-600">*</span></Label>
                    <Input
                      id="cellPhone1"
                      value={motherData.cellPhone1}
                      onChange={(e) => {
                        setMotherData({ ...motherData, cellPhone1: e.target.value });
                        if (errors.motherCellPhone1) setErrors({ ...errors, motherCellPhone1: "" });
                      }}
                      placeholder="Enter 10-digit cell phone"
                      className={errors.motherCellPhone1 ? "border-red-500" : ""}
                      maxLength={10}
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                    {errors.motherCellPhone1 && <p className="text-sm text-red-600 mt-1">{errors.motherCellPhone1}</p>}
                  </div>
                  <div>
                    <Label htmlFor="cellPhone2">Cell Phone 2</Label>
                    <Input
                      id="cellPhone2"
                      value={motherData.cellPhone2}
                      onChange={(e) => {
                        setMotherData({ ...motherData, cellPhone2: e.target.value });
                        if (errors.motherCellPhone2) setErrors({ ...errors, motherCellPhone2: "" });
                      }}
                      placeholder="Enter 10-digit cell phone"
                      className={errors.motherCellPhone2 ? "border-red-500" : ""}
                      maxLength={10}
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                    {errors.motherCellPhone2 && <p className="text-sm text-red-600 mt-1">{errors.motherCellPhone2}</p>}
                  </div>
                  <div>
                    <Label htmlFor="email1">Email 1 <span className="text-red-600">*</span></Label>
                    <Input
                      id="email1"
                      type="email"
                      value={motherData.email1}
                      onChange={(e) => {
                        setMotherData({ ...motherData, email1: e.target.value });
                        if (errors.motherEmail1) setErrors({ ...errors, motherEmail1: "" });
                      }}
                      placeholder="Enter email 1"
                      className={errors.motherEmail1 ? "border-red-500" : ""}
                    />
                    {errors.motherEmail1 && <p className="text-sm text-red-600 mt-1">{errors.motherEmail1}</p>}
                  </div>
                  <div>
                    <Label htmlFor="email2">Email 2</Label>
                    <Input
                      id="email2"
                      type="email"
                      value={motherData.email2}
                      onChange={(e) => {
                        setMotherData({ ...motherData, email2: e.target.value });
                        if (errors.motherEmail2) setErrors({ ...errors, motherEmail2: "" });
                      }}
                      placeholder="Enter email 2"
                      className={errors.motherEmail2 ? "border-red-500" : ""}
                    />
                    {errors.motherEmail2 && <p className="text-sm text-red-600 mt-1">{errors.motherEmail2}</p>}
                  </div>
                </div>

                <div className="mt-4 sm:mt-6 space-y-3 sm:space-y-4">
                  <div>
                    <Label className="mb-2 sm:mb-3 block text-sm sm:text-base">Scheduled Cesarean <span className="text-red-600">*</span></Label>
                    <RadioGroup
                      name="motherScheduledCesarean" // Added name for accessibility and form handling
                      value={motherData.scheduledCesarean}
                      onValueChange={(value) => {
                        setMotherData({ ...motherData, scheduledCesarean: value });
                        if (errors.motherScheduledCesarean) setErrors({ ...errors, motherScheduledCesarean: "" });
                      }}
                      className={errors.motherScheduledCesarean ? "rounded-lg border border-red-500 p-2" : ""}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="cesarean-yes" />
                          <Label htmlFor="cesarean-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="cesarean-no" />
                          <Label htmlFor="cesarean-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.motherScheduledCesarean && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.motherScheduledCesarean}</p>}
                  </div>

                  <div>
                    <Label className="mb-2 sm:mb-3 block text-sm sm:text-base">Multiple Births (if any) <span className="text-red-600">*</span></Label>
                    <RadioGroup
                      name="motherMultipleBirths" // Added name
                      value={motherData.multipleBirths}
                      onValueChange={(value) => {
                        setMotherData({ ...motherData, multipleBirths: value });
                        if (errors.motherMultipleBirths) setErrors({ ...errors, motherMultipleBirths: "" });
                      }}
                      className={errors.motherMultipleBirths ? "rounded-lg border border-red-500 p-2" : ""}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="multiple-yes" />
                          <Label htmlFor="multiple-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="multiple-no" />
                          <Label htmlFor="multiple-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.motherMultipleBirths && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.motherMultipleBirths}</p>}

                    {motherData.multipleBirths === "yes" && (
                      <Input
                        className="mt-3"
                        value={motherData.multipleBirthsSpecify}
                        onChange={(e) => setMotherData({ ...motherData, multipleBirthsSpecify: e.target.value })}
                        placeholder="Please specify"
                      />
                    )}
                  </div>
                </div>

                <div className="mt-4 sm:mt-6 grid grid-cols-1 gap-4 sm:gap-6">
                  <div>
                    <Label htmlFor="permanentAddress" className="text-sm sm:text-base">Permanent Mailing Address <span className="text-red-600">*</span></Label>
                    <AddressInput
                      address={motherData.permanentAddress}
                      onChange={(address) => {
                        setMotherData({ ...motherData, permanentAddress: address });
                        if (errors.motherPermanentAddress) setErrors({ ...errors, motherPermanentAddress: "" });
                      }}
                      prefix="mother"
                      errors={errors}
                    />
                    {errors.motherPermanentAddress && <p className="text-xs sm:text-sm text-red-600 mt-1">{errors.motherPermanentAddress}</p>}
                  </div>
                </div>

                {/* <div className="mt-6 space-y-3">
                  <div className={`flex items-center space-x-2 ${errors.motherIdProof ? "rounded-lg border border-red-500 p-2" : ""}`}>
                    <Checkbox
                      id="motherIdProof"
                      checked={motherData.idProof}
                      onCheckedChange={(checked) => {
                        setMotherData({ ...motherData, idProof: checked as boolean });
                        if (errors.motherIdProof) setErrors({ ...errors, motherIdProof: "" });
                      }}
                      className={errors.motherIdProof ? "border-red-500" : ""}
                    />
                    <Label htmlFor="motherIdProof" className="cursor-pointer">ID Proof (Photocopies to be attached) <span className="text-red-600">*</span></Label>
                  </div>
                  {errors.motherIdProof && <p className="text-sm text-red-600 -mt-2 pl-2 pb-2">{errors.motherIdProof}</p>}
                  
                  <div className={`flex items-center space-x-2 ${errors.motherAddressProof ? "rounded-lg border border-red-500 p-2" : ""}`}>
                    <Checkbox
                      id="motherAddressProof"
                      checked={motherData.addressProof}
                      onCheckedChange={(checked) => {
                        setMotherData({ ...motherData, addressProof: checked as boolean });
                        if (errors.motherAddressProof) setErrors({ ...errors, motherAddressProof: "" });
                      }}
                      className={errors.motherAddressProof ? "border-red-500" : ""}
                    />
                    <Label htmlFor="motherAddressProof" className="cursor-pointer">Address Proof (Photocopies to be attached) <span className="text-red-600">*</span></Label>
                  </div>
                  {errors.motherAddressProof && <p className="text-sm text-red-600 -mt-2 pl-2 pb-2">{errors.motherAddressProof}</p>}
                </div> */}
              </div>

              {/* 2. Father's Information */}
              <div className="mb-4 sm:mb-6 md:mb-8 border-t pt-4 sm:pt-6 md:pt-8">
                <h3 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold mb-3 sm:mb-4 md:mb-6 text-primary break-words">
                  2. Father's Information (Father of unborn child)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
                  <div>
                    <Label htmlFor="fatherFirstName">First Name <span className="text-red-600">*</span></Label>
                    <Input
                      id="fatherFirstName"
                      value={fatherData.firstName}
                      onChange={(e) => {
                        setFatherData({ ...fatherData, firstName: e.target.value });
                        if (errors.fatherFirstName) setErrors({ ...errors, fatherFirstName: "" });
                      }}
                      maxLength={100}
                      placeholder="Enter first name"
                      className={errors.fatherFirstName ? "border-red-500" : ""}
                    />
                    {errors.fatherFirstName && <p className="text-sm text-red-600 mt-1">{errors.fatherFirstName}</p>}
                  </div>
                  <div>
                    <Label htmlFor="fatherMiddleName">Middle Name</Label>
                    <Input
                      id="fatherMiddleName"
                      value={fatherData.middleName}
                      onChange={(e) => {
                        setFatherData({ ...fatherData, middleName: e.target.value });
                        if (errors.fatherMiddleName) setErrors({ ...errors, fatherMiddleName: "" });
                      }}
                      maxLength={100}
                      placeholder="Enter middle name"
                      className={errors.fatherMiddleName ? "border-red-500" : ""}
                    />
                    {errors.fatherMiddleName && <p className="text-sm text-red-600 mt-1">{errors.fatherMiddleName}</p>}
                  </div>
                  <div>
                    <Label htmlFor="fatherSurname">Surname <span className="text-red-600">*</span></Label>
                    <Input
                      id="fatherSurname"
                      value={fatherData.surname}
                      onChange={(e) => {
                        setFatherData({ ...fatherData, surname: e.target.value });
                        if (errors.fatherSurname) setErrors({ ...errors, fatherSurname: "" });
                      }}
                      maxLength={100}
                      placeholder="Enter surname"
                      className={errors.fatherSurname ? "border-red-500" : ""}
                    />
                    {errors.fatherSurname && <p className="text-sm text-red-600 mt-1">{errors.fatherSurname}</p>}
                  </div>
                  <div>
                    <Label htmlFor="fatherOccupation">Occupation <span className="text-red-600">*</span></Label>
                    <Input
                      id="fatherOccupation"
                      value={fatherData.occupation}
                      onChange={(e) => {
                        setFatherData({ ...fatherData, occupation: e.target.value });
                        if (errors.fatherOccupation) setErrors({ ...errors, fatherOccupation: "" });
                      }}
                      placeholder="Enter occupation"
                      className={errors.fatherOccupation ? "border-red-500" : ""}
                    />
                    {errors.fatherOccupation && <p className="text-sm text-red-600 mt-1">{errors.fatherOccupation}</p>}
                  </div>
                  <div>
                    <Label htmlFor="fatherTelephoneRes">Telephone (Res.)</Label>
                    <Input
                      id="fatherTelephoneRes"
                      value={fatherData.telephoneRes}
                      onChange={(e) => setFatherData({ ...fatherData, telephoneRes: e.target.value })}
                      placeholder="Enter telephone number"
                      maxLength={10}
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                  </div>
                  <div>
                    <Label htmlFor="fatherWorkPhone">Work Phone</Label>
                    <Input
                      id="fatherWorkPhone"
                      value={fatherData.workPhone}
                      onChange={(e) => setFatherData({ ...fatherData, workPhone: e.target.value })}
                      placeholder="Enter work phone"
                      maxLength={10}
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                  </div>
                  <div>
                    <Label htmlFor="fatherCellPhone">Cell Phone <span className="text-red-600">*</span></Label>
                    <Input
                      id="fatherCellPhone"
                      value={fatherData.cellPhone}
                      onChange={(e) => {
                        setFatherData({ ...fatherData, cellPhone: e.target.value });
                        if (errors.fatherCellPhone) setErrors({ ...errors, fatherCellPhone: "" });
                      }}
                      placeholder="Enter 10-digit cell phone"
                      className={errors.fatherCellPhone ? "border-red-500" : ""}
                      maxLength={10}
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                    {errors.fatherCellPhone && <p className="text-sm text-red-600 mt-1">{errors.fatherCellPhone}</p>}
                  </div>
                  <div>
                    <Label htmlFor="fatherEmail1">Email 1 <span className="text-red-600">*</span></Label>
                    <Input
                      id="fatherEmail1"
                      type="email"
                      value={fatherData.email1}
                      onChange={(e) => {
                        setFatherData({ ...fatherData, email1: e.target.value });
                        if (errors.fatherEmail1) setErrors({ ...errors, fatherEmail1: "" });
                      }}
                      placeholder="Enter email 1"
                      className={errors.fatherEmail1 ? "border-red-500" : ""}
                    />
                    {errors.fatherEmail1 && <p className="text-sm text-red-600 mt-1">{errors.fatherEmail1}</p>}
                  </div>
                  <div>
                    <Label htmlFor="fatherEmail2">Email 2</Label>
                    <Input
                      id="fatherEmail2"
                      type="email"
                      value={fatherData.email2}
                      onChange={(e) => {
                        setFatherData({ ...fatherData, email2: e.target.value });
                        if (errors.fatherEmail2) setErrors({ ...errors, fatherEmail2: "" });
                      }}
                      placeholder="Enter email 2"
                      className={errors.fatherEmail2 ? "border-red-500" : ""}
                    />
                    {errors.fatherEmail2 && <p className="text-sm text-red-600 mt-1">{errors.fatherEmail2}</p>}
                  </div>
                </div>
              </div>

              {/* 3. Processing and Storage of specimen/s */}
              <div className="mb-6 sm:mb-8 border-t pt-6 sm:pt-8">
                <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-4 sm:mb-6 text-primary break-words">3. Processing and Storage of specimen/s</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-6">
                  <div>
                    <Label htmlFor="hospitalName">Delivery Hospital Name <span className="text-red-600">*</span></Label>
                    <Input
                      id="hospitalName"
                      value={deliveryData.hospitalName}
                      onChange={(e) => {
                        setDeliveryData({ ...deliveryData, hospitalName: e.target.value });
                        if (errors.hospitalName) setErrors({ ...errors, hospitalName: "" });
                      }}
                      placeholder="Enter hospital name"
                      className={errors.hospitalName ? "border-red-500" : ""}
                    />
                    {errors.hospitalName && <p className="text-sm text-red-600 mt-1">{errors.hospitalName}</p>}
                  </div>
                  <div>
                    <Label htmlFor="hospitalLocation">Delivery Hospital Location <span className="text-red-600">*</span></Label>
                    <Input
                      id="hospitalLocation"
                      value={deliveryData.hospitalLocation}
                      onChange={(e) => {
                        setDeliveryData({ ...deliveryData, hospitalLocation: e.target.value });
                        if (errors.hospitalLocation) setErrors({ ...errors, hospitalLocation: "" });
                      }}
                      placeholder="Enter hospital location"
                      className={errors.hospitalLocation ? "border-red-500" : ""}
                    />
                    {errors.hospitalLocation && <p className="text-sm text-red-600 mt-1">{errors.hospitalLocation}</p>}
                  </div>
                  <div>
                    <Label htmlFor="contactNo">Contact No. <span className="text-red-600">*</span></Label>
                    <Input
                      id="contactNo"
                      value={deliveryData.contactNo}
                      onChange={(e) => {
                        setDeliveryData({ ...deliveryData, contactNo: e.target.value });
                        if (errors.hospitalContactNo) setErrors({ ...errors, hospitalContactNo: "" });
                      }}
                      placeholder="Enter 10-digit contact number"
                      className={errors.hospitalContactNo ? "border-red-500" : ""}
                      maxLength={10}
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                    {errors.hospitalContactNo && <p className="text-sm text-red-600 mt-1">{errors.hospitalContactNo}</p>}
                  </div>
                  <div>
                    <Label htmlFor="doctorName">Attending Delivery Doctor's Name</Label>
                    <Input
                      id="doctorName"
                      value={deliveryData.doctorName}
                      onChange={(e) => {
                        setDeliveryData({ ...deliveryData, doctorName: e.target.value });
                      }}
                      placeholder="Enter doctor's name"
                      className={errors.doctorName ? "border-red-500" : ""}
                    />
                    {errors.doctorName && <p className="text-sm text-red-600 mt-1">{errors.doctorName}</p>}
                  </div>
                  <div>
                    <Label htmlFor="doctorPhone">Attending Delivery Doctor's Phone</Label>
                    <Input
                      id="doctorPhone"
                      value={deliveryData.doctorPhone}
                      onChange={(e) => {
                        setDeliveryData({ ...deliveryData, doctorPhone: e.target.value });
                      }}
                      placeholder="Enter 10-digit doctor's phone"
                      className={errors.doctorPhone ? "border-red-500" : ""}
                      maxLength={10}
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                    {errors.doctorPhone && <p className="text-sm text-red-600 mt-1">{errors.doctorPhone}</p>}
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground mt-2 sm:mt-3 md:mt-4 break-words">
                  (Please gather this from Respective Hospital where the Mother is expected to deliver.)
                </p>
              </div>

              {/* 4. Health Questionnaire */}
              <div className="mb-4 sm:mb-6 md:mb-8 border-t pt-4 sm:pt-6 md:pt-8">
                <h3 className="text-base sm:text-lg md:text-xl lg:text-2xl font-bold mb-2 sm:mb-3 md:mb-4 text-primary break-words">
                  4. Health Questionnaire
                </h3>
                <p className="text-xs sm:text-sm mb-3 sm:mb-4 md:mb-6 text-muted-foreground break-words">
                  The following questions are to be answered by the mother and father of the unborn child (biological
                  parents). Answer YES or NO to the questions, by marking a corresponding box. An incomplete questionnaire
                  may result in regulatory restrictions being applied to the utilization and/or storage of your child's
                  sample.
                </p>

                <div className="space-y-2 sm:space-y-3 md:space-y-4">
                  {/* Question 1 */}
                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.feelingHealthyToday ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block font-semibold text-xs sm:text-sm md:text-base break-words">
                      1) Are you feeling healthy and well today? <span className="text-red-600">*</span>
                    </Label>
                    <RadioGroup
                      name="feelingHealthyToday"
                      value={healthAnswers.feelingHealthyToday}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, feelingHealthyToday: value });
                        if (errors.feelingHealthyToday) setErrors({ ...errors, feelingHealthyToday: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-1-yes" />
                          <Label htmlFor="health-1-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-1-no" />
                          <Label htmlFor="health-1-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.feelingHealthyToday && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.feelingHealthyToday}</p>}
                  </div>

                  <div className="font-semibold text-base sm:text-lg mt-4 sm:mt-6 mb-3 sm:mb-4">A) HAVE YOU</div>

                  {/* Question 1a */}
                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.complicationsThisPregnancy ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">1) a) Had any complications with this pregnancy? <span className="text-red-600">*</span></Label>
                    <RadioGroup
                      name="complicationsThisPregnancy"
                      value={healthAnswers.complicationsThisPregnancy}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, complicationsThisPregnancy: value });
                        if (errors.complicationsThisPregnancy) setErrors({ ...errors, complicationsThisPregnancy: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-1a-yes" />
                          <Label htmlFor="health-1a-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-1a-no" />
                          <Label htmlFor="health-1a-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.complicationsThisPregnancy && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.complicationsThisPregnancy}</p>}
                  </div>

                  {/* Question 1b */}
                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.complicationsOtherPregnancy ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">b) Had any complications with any other pregnancy? <span className="text-red-600">*</span></Label>
                    <RadioGroup
                      name="complicationsOtherPregnancy"
                      value={healthAnswers.complicationsOtherPregnancy}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, complicationsOtherPregnancy: value });
                        if (errors.complicationsOtherPregnancy) setErrors({ ...errors, complicationsOtherPregnancy: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-1b-yes" />
                          <Label htmlFor="health-1b-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-1b-no" />
                          <Label htmlFor="health-1b-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.complicationsOtherPregnancy && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.complicationsOtherPregnancy}</p>}
                  </div>

                  {/* Continue with more health questions... */}
                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.priorHealthIssues ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">2) Prior to this pregnancy, had any health issues? <span className="text-red-600">*</span></Label>
                    <RadioGroup
                      name="priorHealthIssues"
                      value={healthAnswers.priorHealthIssues}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, priorHealthIssues: value });
                        if (errors.priorHealthIssues) setErrors({ ...errors, priorHealthIssues: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-2-yes" />
                          <Label htmlFor="health-2-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-2-no" />
                          <Label htmlFor="health-2-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.priorHealthIssues && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.priorHealthIssues}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.maternalMedications ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">
                      3) Been prescribed maternal medications for any reason, with the exception of vitamins, iron
                      supplements? <span className="text-red-600">*</span>
                    </Label>
                    <RadioGroup
                      name="maternalMedications"
                      value={healthAnswers.maternalMedications}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, maternalMedications: value });
                        if (errors.maternalMedications) setErrors({ ...errors, maternalMedications: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-3-yes" />
                          <Label htmlFor="health-3-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-3-no" />
                          <Label htmlFor="health-3-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.maternalMedications && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.maternalMedications}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.donorConception ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">
                      4) Conceived as a result of using either donor sperm, donor ovum or surrogacy? If 'YES' attach
                      family medical history, if available. <span className="text-red-600">*</span>
                    </Label>
                    <RadioGroup
                      name="donorConception"
                      value={healthAnswers.donorConception}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, donorConception: value });
                        if (errors.donorConception) setErrors({ ...errors, donorConception: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-4-yes" />
                          <Label htmlFor="health-4-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-4-no" />
                          <Label htmlFor="health-4-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.donorConception && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.donorConception}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.previousCordBloodAttempt ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">
                      5) Ever attempted to collect cord blood using your current name or a different name at this cord
                      blood bank? <span className="text-red-600">*</span>
                    </Label>
                    <RadioGroup
                      name="previousCordBloodAttempt"
                      value={healthAnswers.previousCordBloodAttempt}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, previousCordBloodAttempt: value });
                        if (errors.previousCordBloodAttempt) setErrors({ ...errors, previousCordBloodAttempt: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-5-yes" />
                          <Label htmlFor="health-5-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-5-no" />
                          <Label htmlFor="health-5-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.previousCordBloodAttempt && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.previousCordBloodAttempt}</p>}
                  </div>

                  <div className="font-semibold text-base sm:text-lg mt-4 sm:mt-6 mb-3 sm:mb-4">B) HAVE YOU EVER</div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.receivedGrowthHormones ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">a) Received human pituitary derived growth hormones? <span className="text-red-600">*</span></Label>
                    <RadioGroup
                      name="receivedGrowthHormones"
                      value={healthAnswers.receivedGrowthHormones}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, receivedGrowthHormones: value });
                        if (errors.receivedGrowthHormones) setErrors({ ...errors, receivedGrowthHormones: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-b1-yes" />
                          <Label htmlFor="health-b1-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-b1-no" />
                          <Label htmlFor="health-b1-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.receivedGrowthHormones && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.receivedGrowthHormones}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.awareOfCordStemCell ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">b) Aware/opt cord stem cell use in cancer medication? <span className="text-red-600">*</span></Label>
                    <RadioGroup
                      name="awareOfCordStemCell"
                      value={healthAnswers.awareOfCordStemCell}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, awareOfCordStemCell: value });
                        if (errors.awareOfCordStemCell) setErrors({ ...errors, awareOfCordStemCell: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-b2-yes" />
                          <Label htmlFor="health-b2-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-b2-no" />
                          <Label htmlFor="health-b2-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.awareOfCordStemCell && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.awareOfCordStemCell}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.bloodDisorder ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">
                      c) Been diagnosed with a blood or bleeding disorder (i.e. leukemia)? <span className="text-red-600">*</span>
                    </Label>
                    <RadioGroup
                      name="bloodDisorder"
                      value={healthAnswers.bloodDisorder}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, bloodDisorder: value });
                        if (errors.bloodDisorder) setErrors({ ...errors, bloodDisorder: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-b3-yes" />
                          <Label htmlFor="health-b3-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-b3-no" />
                          <Label htmlFor="health-b3-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.bloodDisorder && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.bloodDisorder}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.seizures ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">d) Had seizures, convulsions, or fainting spells? <span className="text-red-600">*</span></Label>
                    <RadioGroup
                      name="seizures"
                      value={healthAnswers.seizures}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, seizures: value });
                        if (errors.seizures) setErrors({ ...errors, seizures: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-b4-yes" />
                          <Label htmlFor="health-b4-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-b4-no" />
                          <Label htmlFor="health-b4-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.seizures && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.seizures}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.malariaRabies ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">e) Been diagnosed with malaria or rabies? <span className="text-red-600">*</span></Label>
                    <RadioGroup
                      name="malariaRabies"
                      value={healthAnswers.malariaRabies}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, malariaRabies: value });
                        if (errors.malariaRabies) setErrors({ ...errors, malariaRabies: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-b5-yes" />
                          <Label htmlFor="health-b5-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-b5-no" />
                          <Label htmlFor="health-b5-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.malariaRabies && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.malariaRabies}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.bloodDonorRefused ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">f) Been deferred or refused as a blood donor? <span className="text-red-600">*</span></Label>
                    <RadioGroup
                      name="bloodDonorRefused"
                      value={healthAnswers.bloodDonorRefused}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, bloodDonorRefused: value });
                        if (errors.bloodDonorRefused) setErrors({ ...errors, bloodDonorRefused: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-b6-yes" />
                          <Label htmlFor="health-b6-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-b6-no" />
                          <Label htmlFor="health-b6-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.bloodDonorRefused && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.bloodDonorRefused}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.infectionsOrSurgery ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">
                      g) Had any infections, surgery or serious illness such as Heart, Lung Disease, Cancer, Leukemia,
                      Lymphoma, Melanoma, Diabetes, Chest Pains, Asthma or Shortness of breath? <span className="text-red-600">*</span>
                    </Label>
                    <RadioGroup
                      name="infectionsOrSurgery"
                      value={healthAnswers.infectionsOrSurgery}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, infectionsOrSurgery: value });
                        if (errors.infectionsOrSurgery) setErrors({ ...errors, infectionsOrSurgery: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-b7-yes" />
                          <Label htmlFor="health-b7-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-b7-no" />
                          <Label htmlFor="health-b7-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.infectionsOrSurgery && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.infectionsOrSurgery}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.hepatitisJaundice ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">
                      h) Had Hepatitis, Yellow Jaundice, Liver Disease, or A Positive Blood test for Hepatitis A, B, or C? <span className="text-red-600">*</span>
                    </Label>
                    <RadioGroup
                      name="hepatitisJaundice"
                      value={healthAnswers.hepatitisJaundice}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, hepatitisJaundice: value });
                        if (errors.hepatitisJaundice) setErrors({ ...errors, hepatitisJaundice: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-b8-yes" />
                          <Label htmlFor="health-b8-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-b8-no" />
                          <Label htmlFor="health-b8-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.hepatitisJaundice && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.hepatitisJaundice}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.hlaTyped ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">i) Been HLA tissue typed? <span className="text-red-600">*</span></Label>
                    <RadioGroup
                      name="hlaTyped"
                      value={healthAnswers.hlaTyped}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, hlaTyped: value });
                        if (errors.hlaTyped) setErrors({ ...errors, hlaTyped: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-b9-yes" />
                          <Label htmlFor="health-b9-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-b9-no" />
                          <Label htmlFor="health-b9-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.hlaTyped && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.hlaTyped}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.hivTest ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">
                      j) Had clinical or laboratory evidence (a positive test) of HIV, HTLV-I, VTLV-II HPV or Syphilis? <span className="text-red-600">*</span>
                    </Label>
                    <RadioGroup
                      name="hivTest"
                      value={healthAnswers.hivTest}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, hivTest: value });
                        if (errors.hivTest) setErrors({ ...errors, hivTest: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-b10-yes" />
                          <Label htmlFor="health-b10-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-b10-no" />
                          <Label htmlFor="health-b10-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.hivTest && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.hivTest}</p>}
                  </div>

                  <div className={`p-2 sm:p-3 md:p-4 border rounded-lg ${errors.aidsComplications ? "border-red-500 bg-red-50 dark:bg-red-950/10" : "bg-muted/20"}`}>
                    <Label className="mb-2 sm:mb-3 block text-xs sm:text-sm md:text-base break-words">
                      k) Had AIDS or any of its' complications, (progressive multifocal Leukoencephalopathy or Lymphoma);
                      had a sexual partner who has had AIDS (HIV) or any of its' complications or have been at risk for
                      AIDS? <span className="text-red-600">*</span>
                    </Label>
                    <RadioGroup
                      name="aidsComplications"
                      value={healthAnswers.aidsComplications}
                      onValueChange={(value) => {
                        setHealthAnswers({ ...healthAnswers, aidsComplications: value });
                        if (errors.aidsComplications) setErrors({ ...errors, aidsComplications: "" });
                      }}
                    >
                      <div className="flex gap-4 sm:gap-6">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="health-b11-yes" />
                          <Label htmlFor="health-b11-yes" className="text-sm sm:text-base">YES</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="health-b11-no" />
                          <Label htmlFor="health-b11-no" className="text-sm sm:text-base">NO</Label>
                        </div>
                      </div>
                    </RadioGroup>
                    {errors.aidsComplications && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.aidsComplications}</p>}
                  </div>
                </div>

                {/* Explanations Section */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <Label htmlFor="explanations" className="text-sm sm:text-base md:text-lg font-semibold mb-2 sm:mb-3 block break-words">
                    PLEASE EXPLAIN ANY 'YES' ANSWERS TO THE QUESTIONS
                  </Label>
                  <p className="text-xs sm:text-sm text-muted-foreground mb-2 sm:mb-3 break-words">
                    (Document the question number with corresponding explanation. Attach additional pages if necessary.)
                  </p>
                  <Textarea
                    id="explanations"
                    value={explanations}
                    onChange={(e) => {
                      setExplanations(e.target.value);
                      if (errors.explanations) setErrors({ ...errors, explanations: "" });
                    }}
                    maxLength={500}
                    className={`w-full min-h-[120px] sm:min-h-[150px] p-3 sm:p-4 border rounded-lg text-sm sm:text-base ${errors.explanations ? "border-red-500" : "border-border"}`}
                    placeholder="Enter explanations here..."
                  />
                  {errors.explanations && <p className="text-xs sm:text-sm text-red-600 mt-2">{errors.explanations}</p>}
                  <p className="text-[10px] sm:text-xs text-muted-foreground mt-1 sm:mt-2">{explanations.length}/500 characters</p>
                </div>

                {/* Certification Statement */}
                <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-muted/20 rounded-lg">
                  <p className="text-sm sm:text-base font-semibold break-words">
                    I (we) certify that I (we) have answered the questions truthfully and to the best of my (our)
                    knowledge.
                  </p>
                </div>

                {/* Signature Section */}
                <div className="mt-4 sm:mt-6 md:mt-8 space-y-6 sm:space-y-8">
                  <div className="border-t pt-4 sm:pt-6">
                    <h4 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Mother/Client</h4>
                    <div className="space-y-3 sm:space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                          <Label htmlFor="motherName">Name of Mother/Client <span className="text-red-600">*</span></Label>
                          <Input
                            id="motherName"
                            value={motherName}
                            onChange={(e) => {
                              setMotherName(e.target.value);
                              if (errors.motherName) setErrors({ ...errors, motherName: "" });
                            }}
                            placeholder="Enter full name"
                            className={errors.motherName ? "border-red-500" : ""}
                          />
                          {errors.motherName && <p className="text-sm text-red-600 mt-1">{errors.motherName}</p>}
                        </div>
                        <div>
                          <Label htmlFor="motherSignatureDate">Date (dd/mm/yy) <span className="text-red-600">*</span></Label>
                          <Input
                            id="motherSignatureDate"
                            type="date"
                            value={motherSignatureDate}
                            onChange={(e) => {
                              setMotherSignatureDate(e.target.value);
                              if (errors.motherSignatureDate) setErrors({ ...errors, motherSignatureDate: "" });
                            }}
                            // Earlier behavior (auto-set current date only, not editable):
                            // disabled
                            max={getTodayYMD()}
                            className={errors.motherSignatureDate ? "border-red-500" : ""}
                          />
                          {errors.motherSignatureDate && <p className="text-sm text-red-600 mt-1">{errors.motherSignatureDate}</p>}
                        </div>
                      </div>
                      <div>
                        <Label>Signature of Mother/Client <span className="text-red-600">*</span></Label>
                        <SignaturePad 
                          onSignatureSave={handleMotherSignatureSave} 
                          enabledTabs={["draw", "upload"]}
                        />
                        {errors.motherSignature && <p className="text-sm text-red-600 mt-1">{errors.motherSignature}</p>}
                        
                        {motherSignature && (
                          <div className="mt-4 p-4 border rounded-lg bg-muted/20">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-sm text-muted-foreground">Saved Signature:</p>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setImagePreviewUrl(motherSignature);
                                  setShowImagePreview(true);
                                }}
                                className="gap-2"
                              >
                                <Eye className="w-4 h-4" />
                                View Full Size
                              </Button>
                            </div>
                            <img src={motherSignature} alt="Mother signature" className="border rounded-lg max-w-xs bg-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-4 sm:pt-6">
                    <h4 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Father</h4>
                    <div className="space-y-3 sm:space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                        <div>
                          <Label htmlFor="fatherName">Name of Father <span className="text-red-600">*</span></Label>
                          <Input
                            id="fatherName"
                            value={fatherName}
                            onChange={(e) => {
                              setFatherName(e.target.value);
                              if (errors.fatherName) setErrors({ ...errors, fatherName: "" });
                            }}
                            placeholder="Enter full name"
                            className={errors.fatherName ? "border-red-500" : ""}
                          />
                          {errors.fatherName && <p className="text-sm text-red-600 mt-1">{errors.fatherName}</p>}
                        </div>
                        <div>
                          <Label htmlFor="fatherSignatureDate">Date (dd/mm/yy) <span className="text-red-600">*</span></Label>
                          <Input
                            id="fatherSignatureDate"
                            type="date"
                            value={fatherSignatureDate}
                            onChange={(e) => {
                              setFatherSignatureDate(e.target.value);
                              if (errors.fatherSignatureDate) setErrors({ ...errors, fatherSignatureDate: "" });
                            }}
                            // Earlier behavior (auto-set current date only, not editable):
                            // disabled
                            max={getTodayYMD()}
                            className={errors.fatherSignatureDate ? "border-red-500" : ""}
                          />
                          {errors.fatherSignatureDate && <p className="text-sm text-red-600 mt-1">{errors.fatherSignatureDate}</p>}
                        </div>
                      </div>
                      <div>
                        <Label>Signature of Father <span className="text-red-600">*</span></Label>
                        <SignaturePad 
                          onSignatureSave={handleFatherSignatureSave} 
                          enabledTabs={["draw", "upload"]}
                        />
                        {errors.fatherSignature && <p className="text-sm text-red-600 mt-1">{errors.fatherSignature}</p>}
                        
                        {fatherSignature && (
                          <div className="mt-4 p-4 border rounded-lg bg-muted/20">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-sm text-muted-foreground">Saved Signature:</p>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setImagePreviewUrl(fatherSignature);
                                  setShowImagePreview(true);
                                }}
                                className="gap-2"
                              >
                                <Eye className="w-4 h-4" />
                                View Full Size
                              </Button>
                            </div>
                            <img src={fatherSignature} alt="Father signature" className="border rounded-lg max-w-xs bg-white" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div> {/* End of scrolling wrapper */}


            {/* Complete Scell Care Memorandum */}
            <div className="pt-4 sm:pt-6 md:pt-8 mt-4 sm:mt-6 md:mt-8">
              <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold mb-4 sm:mb-6 text-primary text-center break-words">Scell Care - Memorandum</h3>

              <div className="prose prose-sm max-w-none space-y-4 sm:space-y-6">
                <div className="bg-muted/30 p-3 sm:p-4 md:p-6 rounded-lg">
                  <div className="mb-4 sm:mb-6">
                    <Label htmlFor="agreementDate" className="text-sm sm:text-base font-semibold mb-2 block break-words">
                      This Agreement is entered into on: <span className="text-red-600">*</span>
                    </Label>
                    <Input
                      id="agreementDate"
                      type="date"
                      value={agreementDate}
                      onChange={(e) => {
                        setAgreementDate(e.target.value);
                        if (errors.agreementDate) setErrors({ ...errors, agreementDate: "" });
                      }}
                      // Earlier behavior (auto-set current date only, not editable):
                      // disabled
                      max={getTodayYMD()}
                      className={`w-full sm:max-w-xs text-sm sm:text-base ${errors.agreementDate ? "border-red-500" : ""}`}
                    />
                    {errors.agreementDate && <p className="text-xs sm:text-sm text-red-600 mt-1">{errors.agreementDate}</p>}
                  </div>

                  <p className="mb-3 sm:mb-4 font-semibold text-sm sm:text-base break-words">By and Between:</p>

                  <p className="mb-3 sm:mb-4 text-xs sm:text-sm md:text-base break-words">
                    <strong>I)</strong> Transcell Biosciences Private Limited, a company incorporated under the companies
                    Act, 1956, having its registered office at Corporate Office: 8th Floor, Western Pearl, Hitech City Rd, Hyderabad - 500 034, Telangana,
                    India., (hereinafter referred to as 'Transcell", which terms unless repugnant to the context shall
                    include its successors in interest and permitted assigns) of the First Part;
                  </p>

                  <p className="mb-2 text-xs sm:text-sm md:text-base">
                    <strong>And</strong>
                  </p>

                  <div className="space-y-3 sm:space-y-4 mb-3 sm:mb-4">
                    <p className="font-semibold text-sm sm:text-base break-words">II) Client Information:</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <Label htmlFor="clientTitle">Title <span className="text-red-600">*</span></Label>
                        <Input
                          id="clientTitle"
                          value={clientPartyInfo.clientTitle}
                          onChange={(e) => {
                            setClientPartyInfo({ ...clientPartyInfo, clientTitle: e.target.value });
                            if (errors.clientTitle) setErrors({ ...errors, clientTitle: "" });
                          }}
                          placeholder="Mrs./Mr./Ms."
                          className={errors.clientTitle ? "border-red-500" : ""}
                        />
                        {errors.clientTitle && <p className="text-sm text-red-600 mt-1">{errors.clientTitle}</p>}
                      </div>
                      <div>
                        <Label htmlFor="clientFullName">Full Name <span className="text-red-600">*</span></Label>
                        <Input
                          id="clientFullName"
                          value={clientPartyInfo.clientFullName}
                          onChange={(e) => {
                            setClientPartyInfo({ ...clientPartyInfo, clientFullName: e.target.value });
                            if (errors.clientFullName) setErrors({ ...errors, clientFullName: "" });
                          }}
                          placeholder="Enter full name"
                          className={errors.clientFullName ? "border-red-500" : ""}
                        />
                        {errors.clientFullName && <p className="text-sm text-red-600 mt-1">{errors.clientFullName}</p>}
                      </div>
                      <div>
                        <Label htmlFor="relationTitle">Relation <span className="text-red-600">*</span></Label>
                        <Input
                          id="relationTitle"
                          value={clientPartyInfo.relationTitle}
                          onChange={(e) => {
                            setClientPartyInfo({ ...clientPartyInfo, relationTitle: e.target.value });
                            if (errors.relationTitle) setErrors({ ...errors, relationTitle: "" });
                          }}
                          placeholder="Wife of/Son of/Daughter of"
                          className={errors.relationTitle ? "border-red-500" : ""}
                        />
                        {errors.relationTitle && <p className="text-sm text-red-600 mt-1">{errors.relationTitle}</p>}
                      </div>
                      <div>
                        <Label htmlFor="relationName">Relation Name <span className="text-red-600">*</span></Label>
                        <Input
                          id="relationName"
                          value={clientPartyInfo.relationName}
                          onChange={(e) => {
                            setClientPartyInfo({ ...clientPartyInfo, relationName: e.target.value });
                            if (errors.relationName) setErrors({ ...errors, relationName: "" });
                          }}
                          placeholder="Mr./Mrs./Ms. Name"
                          className={errors.relationName ? "border-red-500" : ""}
                        />
                        {errors.relationName && <p className="text-sm text-red-600 mt-1">{errors.relationName}</p>}
                      </div>
                      <div>
                        <Label htmlFor="clientResidence">Residence <span className="text-red-600">*</span></Label>
                        <Input
                          id="clientResidence"
                          value={clientPartyInfo.residence}
                          onChange={(e) => {
                            setClientPartyInfo({ ...clientPartyInfo, residence: e.target.value });
                            if (errors.clientResidence) setErrors({ ...errors, clientResidence: "" });
                          }}
                          placeholder="Enter residence"
                          className={errors.clientResidence ? "border-red-500" : ""}
                        />
                        {errors.clientResidence && <p className="text-sm text-red-600 mt-1">{errors.clientResidence}</p>}
                      </div>
                      <div>
                        <Label htmlFor="clientCity">City <span className="text-red-600">*</span></Label>
                        <Input
                          id="clientCity"
                          value={clientPartyInfo.city}
                          onChange={(e) => {
                            setClientPartyInfo({ ...clientPartyInfo, city: e.target.value });
                            if (errors.clientCity) setErrors({ ...errors, clientCity: "" });
                          }}
                          placeholder="Enter city"
                          className={errors.clientCity ? "border-red-500" : ""}
                        />
                        {errors.clientCity && <p className="text-sm text-red-600 mt-1">{errors.clientCity}</p>}
                      </div>
                      <div>
                        <Label htmlFor="clientState">State <span className="text-red-600">*</span></Label>
                        <Input
                          id="clientState"
                          value={clientPartyInfo.state}
                          onChange={(e) => {
                            setClientPartyInfo({ ...clientPartyInfo, state: e.target.value });
                            if (errors.clientState) setErrors({ ...errors, clientState: "" });
                          }}
                          placeholder="Enter state"
                          className={errors.clientState ? "border-red-500" : ""}
                        />
                        {errors.clientState && <p className="text-sm text-red-600 mt-1">{errors.clientState}</p>}
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm italic break-words">
                      (here in after referred to as the "client", unless repugnant to the context shall include its
                      successor in interest and permitted assigns) of the Second Part.
                    </p>
                  </div>

                  <p className="font-semibold mt-4 sm:mt-6 text-sm sm:text-base break-words">
                    THIS AGREEMENT IS FOR THE FOLLOWING SERVICE TO BE PROVIDED BY TRANSCELL TO THE CLIENT:
                  </p>
                  <p className="text-xs sm:text-sm md:text-base break-words">Processing and Storage of Umbilical Cord for the intended applications</p>
                </div>

                {/* Section A - Definitions */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">A) Definitions</h4>
                  <div className="space-y-2 sm:space-y-3 pl-2 sm:pl-4">
                    <p> In this Agreement the following expressions are used in the context mentioned below:</p>
                    <p>
                      <strong>• Baby:</strong> The newborn baby (neonate) in respect of whom the Product of Umbilical
                      Cord and/or MSC's from Wharton's jelly as stock is stored by Transcell.
                    </p>
                    <p>
                      <strong>• Client:</strong> The biological mother of the baby or father or legal guardian of the
                      Baby, in case the mother cannot be the legal guardian, desirous of storing the Product of
                      Umbilical Cord and/or MSC's from Wharton's Jelly with Transcell.
                    </p>
                    <p>
                      <strong>• Umbilical Cord:</strong> The portion of the Umbilical Cord that remains in the placenta
                      following the delivery of the neonate; with residing blood and tissue stem cells.
                    </p>
                    <p>
                      <strong>• Enrollment Date/s:</strong> The date on which the Client executes this Agreement as well
                      as Enrollment & Consent Form.
                    </p>
                    <p>
                      <strong>• Maternal Blood:</strong> Means the blood (5ml only) collected from the biological mother
                      of the Baby and also from the surrogate mother of the Baby(if applicable) within 48 hours before
                      or after the birth of the baby.
                    </p>
                    <p>
                      <strong>• Physician:</strong> Means the doctor/obstetrician/gynecologist, engaged by the Client,
                      responsible for conducting the delivery as well as Umbilical Cord collection of the Baby, as
                      indicated in the Enrollment Form.
                    </p>
                    <p>
                      <strong>• Product:</strong> Means the Stem Cells obtained from the Cord.
                    </p>
                    <p>
                      <strong>• Specimen/s:</strong> Means the Cord.
                    </p>
                    <p>
                      <strong>• Storage Facility:</strong> Means the cryo preservation facility of Transcell, located at
                      ALEAP Industrial Estate, Plot No: 64, Road No. 5, ALEAP Industrial Estate, Pragathi Nagar, Hyderabad - 500 090, Telangana,
                      INDIA.
                    </p>
                    <p>
                      <strong>• Collection Kit:</strong> The Kit consisting of requisite materials used for the
                      collection of specimen/s.
                    </p>
                    <p>
                      <strong>• Expanded Tissue Cells:</strong> Cultured Mesenchymal Cells.
                    </p>
                  </div>
                </div>

                {/* Section B - Purpose */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">B) Purpose</h4>
                  <p className="text-xs sm:text-sm md:text-base break-words">
                    Transcell Biosciences Pvt Ltd's intends to make the Clients Cord derived stem cells available primarily
                    for future elective needs.
                  </p>
                </div>

                {/* Section C - Processing and storage */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">C) Processing and Storage of Specimen/s</h4>
                  <p className="text-xs sm:text-sm md:text-base break-words">
                    The cord and related specimen is processed under strict laboratory conditions, abiding to standards
                    within 48 hours of delivery of the baby to ensure highest possible yield. The processed sample would
                    be stored in liquid vapour Nitrogen. Transcell reserves the right to discard the specimen/s in case
                    they do not match the minimum requirement with prior intimation to the client.
                  </p>
                </div>

                {/* Section D - Service to be provided */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">D) Service to be Provided by Transcell</h4>
                  <p className="mb-3 sm:mb-4 text-xs sm:text-sm md:text-base break-words">
                    Subject to the terms and conditions of this Agreement, Transcell shall immediately on receipt of the
                    samples would conduct or cause to be conducted the following:
                  </p>
                  <ol className="list-decimal pl-4 sm:pl-6 space-y-2 text-xs sm:text-sm md:text-base">
                    <li>
                      <strong>Processing, cryo-preservation:</strong> The initial processing of the sample to separate,
                      concentrate the stem cells, preparation of the stem cells for freezing and freezing in liquid
                      vapour Nitrogen. Processing of stem cells may be either manual or automated (SEPAX). Mesenchymal
                      stem cells isolated from cord tissue is by explant method.
                    </li>
                    <li>
                      <strong>Testing:</strong> A microbiological screen on the specimen, screening of the Maternal
                      Blood for Infectious Disease Markers (IDM) for HIV, Hepatitis B, Hepatitis C, Syphilis, Cytomegalo
                      Virus (CMV), Human T-Cell Lymphotrophic Virus (HTLV), Malaria by in house and NAT method. Testing
                      is performed for cell counts and sterility on the product.
                    </li>
                    <li>
                      CFU, NBS, HLA & HLA cross matching will be provided as per the package opted from Annexure I.
                    </li>
                  </ol>
                </div>

                {/* Section E - Responsibilities of the Client */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">E) Responsibilities of the Client</h4>
                  <p className="mb-3 sm:mb-4 text-xs sm:text-sm md:text-base break-words">The Client undertakes that he/she shall:</p>
                  <ol className="list-decimal pl-4 sm:pl-6 space-y-2 sm:space-y-3 text-xs sm:text-sm md:text-base">
                    <li>
                      Execute the enrollment, consent form along with the agreement form and all the required documents.
                      The same shall be submitted to Transcell representative/s or Transcell Biosciences Pvt. Ltd., during
                      the time of registration, prior to delivery or within 48 hours form the delivery time so as to
                      process the specimen/s failing which Transcell would not own responsibility of processing the
                      specimen/s and issuing the confirmation of the same.
                    </li>
                    <li>
                      Provide the maternal blood, umbilical cord to Transcell and give consent to processing and storage
                      of the specimen/s, in accordance with the terms hereof.
                    </li>
                    <li>
                      In case of non-availability of collection representative in interior locations, client needs to
                      appoint the physician, make payment to the physician for conducting the delivery of the baby and
                      collection of the specimen/s as per the requirements of Transcell.
                    </li>
                    <li>
                      Keep Transcell informed of client address, hospital address where delivery is to be conducted, the
                      due date of the delivery of the baby and any changes thereof.
                    </li>
                    <li>
                      Should assist in the arrangement for transport of specimen/s to the facility. Transcell would own
                      the responsibility in all the major locations which would be confirmed during the time of
                      registration and in case Client moves to any remote place during the time of delivery then Client
                      owns the entire responsibility of collection, transport of the specimen/s and ensures that it
                      reaches within 48 hours from the time of delivery. The title and risk over the Maternal Blood,
                      Umbilical Cord passes on to Transcell only on due delivery of the same to Transcell. Until such
                      delivery, Transcell will not be liable for any loss or damage to such material supplied by the
                      Client..
                    </li>
                    <li>
                      Client should inform Transcell prior to the delivery time to Transcell so that the requisite
                      arrangements of collection can be made wherever applicable.
                    </li>
                    <li>
                      Comply with all the terms and conditions under this agreement, enrollment and consent form. Ensure
                      timely payment of the prescribed fees.
                    </li>
                    <li>
                      Pay the cheque bounce charge (Rs. 500/- per cheque bounce) and late payment charge of Rs. 1000/-
                      in case of default in payment.
                    </li>
                    <li>
                      To carry the Transcell's Collection Kit that is provided on enrollment confirmation and consent
                      for collection of sample or during the time of delivery.
                    </li>
                  </ol>
                </div>

                {/* Section F - Infectious Disease Testing */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">F) Infectious Disease Testing</h4>
                  <p className="mb-2 sm:mb-3 text-xs sm:text-sm md:text-base break-words">
                    i) The Client hereby acknowledges that by executing this Agreement, the Enrollment and Consent form,
                    the Client hereby grants its consent to Transcell to perform the testing, or to have another entity
                    engaged by Transcell to perform the testing, on the Maternal Blood, and sample for stem cells.
                  </p>
                  <p className="text-xs sm:text-sm md:text-base break-words">
                    ii)Notification of positive IDM testing results for HIV, Hepatitis B & C, HTLV, and Syphilis shall
                    be sent to the Client and the physicians, as per Transcell's policies, processes and procedures. If
                    the positive test results of the IDM screening mentioned above are confirmed, the Client here by
                    gives it's consent to TranscelI to provide these results to the Client and its Physician. In the
                    event of laws requiring the disclosure of the result to any authority, the Client is deemed to have
                    given consent for such an eventuality.
                  </p>
                </div>

                {/* Section G - Fees */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">G) Fees</h4>
                  <p className="mb-3 sm:mb-4 text-xs sm:text-sm md:text-base break-words">
                    In consideration for services being rendered by Transcell in terms hereof, the Client shall pay to
                    Transcell the following fees:
                  </p>
                  <div className="bg-muted/30 p-3 sm:p-4 rounded">
                    <p className="text-xs sm:text-sm md:text-base">(a) Registration Fees: Rs.10,000/-</p>
                    <p className="text-xs sm:text-sm md:text-base">(b) Processing Fees: As per package selected</p>
                    <p className="text-xs sm:text-sm md:text-base">(c) Storage Fees: As per package selected</p>
                  </div>
                  <p className="mt-3 sm:mt-4 text-xs sm:text-sm break-words">
                    i) The charges are specific for the collection, transport and preservation of Stem Cells for the
                    tenure of minimum 21 years / lifetime along with all the commitments and offerings made specified in
                    agreement as per the Annexure I.
                  </p>
                  <p className="mt-3 sm:mt-4 text-xs sm:text-sm break-words">
                    ii) In case of EMI where in the client provides post dated Cheques to the company, the client has to
                    ensure that sufficient funds are available on the cheque clearance date. If the cheques are bounced,
                    Refer Clause 'E(viii)' for applicable charges.
                  </p>
                  <p className="mt-3 sm:mt-4 text-xs sm:text-sm break-words">
                    iii) All payments made to Transcell would be backed upon by valid receipt which would be sent along
                    with final agreement copy.
                  </p>
                </div>

                {/* Section H - Storage Terms */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">H) Storage Terms</h4>
                  <p className="mb-2 sm:mb-3 text-xs sm:text-sm md:text-base break-words">
                    i) The Products, subject to the terms of Clause and Clause 'D' above, will be stored at the storage
                    facility located at Hyderabad. Transcell retains the right to relocate the products or a portion
                    thereof to another storage facility, Transcell will intimate the Client within 14 days of such
                    relocation in case of an unplanned shift to ensure the safety of the sample during any calamity or
                    constraints faced which are uncontrollable or beyond the reasonable control of Transcell. In case of
                    any planned shift the same would be intimated to the Client prior to the shift with specified
                    reasons for the shift and Transcell would entirely own the responsibility for the quality of the
                    sample during such shifting.
                  </p>
                  <p className="text-xs sm:text-sm md:text-base break-words">
                    ii) The products will be stored in the storage facility subject to the client complying with the
                    terms and conditions of this agreement and as long as all fees payable by the client have been paid
                    in a timely manner, failing which Transcell shall have the right to deal with the products in
                    accordance with the provisions as stated in Clause 'R.(v)' hereunder.
                  </p>
                </div>

                {/* Section I - Representation and Warranties */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">I) Representation and Warranties</h4>
                  <p className="mb-3 sm:mb-4 text-xs sm:text-sm md:text-base break-words">The Client hereby represents and warrants to Transcell that:</p>
                  <ol className="list-[lower-roman] pl-4 sm:pl-6 space-y-1 sm:space-y-2 text-xs sm:text-sm md:text-base">
                    <li>
                      Has full power and authority to enter into this Agreement and carry out the actions contemplated
                      hereunder;
                    </li>
                    <li>
                      Is carrying the Baby or is duly authorized by the biological mother of the Baby to execute this
                      Agreement;
                    </li>
                    <li>All decisions taken in terms of this Agreement are completely voluntary;</li>
                    <li>
                      It has disclosed all relevant information including all the answers to the health questionnaire to
                      the best of knowledge to Transcell.
                    </li>
                  </ol>
                </div>

                {/* Section J - Assumption of Risk */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">J) Assumption of Risk</h4>
                  <p className="text-xs sm:text-sm md:text-base break-words">
                    The Client acknowledges that: It has been fully informed of, accepts and agrees to the conditions,
                    risks, limitations and costs of processing, storage and usage of the Products.
                  </p>
                </div>

                {/* Section K - Transurance */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">K) Transurance</h4>
                  <ol className="list-decimal pl-4 sm:pl-6 space-y-1 sm:space-y-2 text-xs sm:text-sm md:text-base">
                    <li>
                      Transcell assures that if the sample stored at its facility is not retrieved for any Client
                      specific requirement, Scell Care will use its best efforts to find a suitable HLA match or pay up
                      to Rs.20,00,000 (Twenty Lakh only) subject to justification of the requirement.
                    </li>
                    <li>
                      In the event that the child's stem cell unit is required for any application, Scell Care supports
                      with free of cost treatment at accredited and approved transplant centers in India/ worldwide to
                      child and his/her immediate family.
                    </li>
                    <li>
                      Full payments should have been received by Transcell Biosciences as per the plan without availing any
                      discount and any payment default.
                    </li>
                  </ol>
                </div>

                {/* Section L - Rights to Products */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">L) Rights to Products</h4>
                  <ol className="list-decimal pl-4 sm:pl-6 space-y-2 sm:space-y-3 text-xs sm:text-sm md:text-base">
                    <li>
                      If the Client is the only parent/legal guardian of the Baby, she/he shall be solely liable for all
                      the obligations and entitled to all the rights hereunder. If the Client is the other parent/legal
                      guardian of the Baby, both the parents shall be jointly and severally liable for the obligations
                      and entitled to the rights hereunder.
                    </li>
                    <li>
                      If the Client does not submit a request for renewal of services two months prior to the expiry of
                      21 years from the date of storage of the Products, or for retrieval of the units, or relinquishes
                      and waives all its rights and claims to the units, Transcell shall have the right, in its sole
                      discretion, to utilize, donate for research or otherwise dispose of the Products in any manner it
                      deems fit. The intimation about completion of tenure would be made by Transcell 6 months prior to
                      tenure completion in the last updated address details.
                    </li>
                  </ol>
                </div>

                {/* Section M - Retrieval of Product */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">M) Retrieval of Product</h4>
                  <p className="text-xs sm:text-sm md:text-base break-words">
                    Transcell will put in its best effort to complete the retrieval and shipping during business hours
                    within Seven (7) days of receipt of written request from the client and also a written requisition
                    from the treating physicians. The Client or the Client's designated representative shall have the
                    option of designating a shipper to pick up the stored unit at Transcell storage facility. Transcell
                    shall ship the sample to any location worldwide as confirmed during the time of retrieval by the
                    client and on receipt of the written consent of the Client for free of cost.
                  </p>
                </div>

                {/* Section N - Disclaimer */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">N) Disclaimer</h4>
                  <ol className="list-decimal pl-4 sm:pl-6 space-y-1 sm:space-y-2 text-xs sm:text-sm md:text-base">
                    <li>
                      Neither Transcell nor any of its Directors, Representatives, Officers, Employees, Consultants and
                      Agents have made any representations, guarantees or warranties, express or implied, to Client of
                      any kind other than those disclosed herein. However, any amendments issued would be valid duly
                      signed by authorized representatives.
                    </li>
                    <li>
                      Transcell hereby expressly states that there is no guarantee as to the success of any intended
                      application contemplated herein and the usability of the unit which can be determined.
                    </li>
                    <li>
                      Transcell expressly disclaims any liability if the samples are not collected in accordance with
                      the terms of this Agreement. Transcell expressly disclaims any responsibility to provide any other
                      services other than as specifically stated under this Agreement. In case of any special services
                      to be provided the same is to be confirmed via written instrument issued as amendment to the
                      agreement signed by authorized representatives and the Client.
                    </li>
                  </ol>
                </div>

                {/* Section O - Limitation of Liability */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">O) Limitation of Liability</h4>
                  <ol className="list-decimal pl-4 sm:pl-6 space-y-2 sm:space-y-3 text-xs sm:text-sm md:text-base">
                    <li>
                      <strong>Multiple Births:</strong> In the event of multiple births to the Client, if the Client
                      desires to engage Transcell to process, cryo-preserve and store the unit for each baby, the Client
                      shall check the appropriate box on the Enrollment Form and execute and resubmit the Enrollment and
                      Consent Form to Transcell.
                    </li>
                    <li>
                      It is hereby agreed between the Parties that Transcell's liability to the Client in respect of the
                      aforesaid will be limited to the refund in accordance with Clause 'P'. The person/s for which the
                      unit is stored shall at all times be deemed to be bound by the terms and conditions of this
                      Agreement. The Client hereby indemnifies and agrees to hold harmless Transcell, its Directors,
                      Representatives, Officers, Employees, Consultants, Agents, Shareholders, and Affiliates from any
                      and all claims, liabilities, demands and causes of action asserted against Transcell by such
                      person/s.
                    </li>
                  </ol>
                </div>

                {/* Section P - Refund */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">P) Refund</h4>
                  <ol className="list-decimal pl-4 sm:pl-6 space-y-2 sm:space-y-3 text-xs sm:text-sm md:text-base">
                    <li>
                      In the event that, this Agreement is terminated by the Client in terms hereof prior to the
                      collection of the sample, Transcell shall refund all amounts paid by the Client other than the
                      Registration Fees within 30 days from the intimation by the Client to Transcell.
                    </li>
                    <li>
                      In the event, the sample is found to be insufficient/unfit for processing by Transcell as in
                      Clause and Clause 'D' above, the Processing Fees and the Storage Fees paid for the applicable unit
                      which cannot be so processed and stored, shall be refunded by Transcell. The Registration Fees
                      shall however not be refunded to the Client.
                    </li>
                    <li>
                      In the event, the sample is found to be insufficient/unfit for processing by Transcell as in
                      Clause and Clause 'D' above, the Processing Fees and the Storage Fees paid for the applicable unit
                      which cannot be so processed and stored, shall be refunded by Transcell. The Registration Fees
                      shall however not be refunded to the Client.
                    </li>
                    <li>
                      In either of the above stated cases the sample will be disposed of by Transcell in the manner it
                      deems appropriate.
                    </li>
                    <li>
                      Subject to the above clauses, in case of premature withdrawal or retrieval before the storage plan
                      as opted by the client, a prorate refund of the Storage Fees of the unexpired period will be made
                      with appropriate conditions.
                    </li>
                  </ol>
                </div>

                {/* Section Q - Force Majeure */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">Q) Force Majeure</h4>
                  <p className="text-xs sm:text-sm md:text-base break-words">
                    If either party is prevented from performing its obligation hereunder from causes which are beyond
                    its reasonable control, such as, but not limited to, acts of God or elements, bandhs, embargoes or
                    Government orders or restrictions, the other party shall be excused for nonperformance of its
                    obligation during the period such cause continues to exist, to a maximum extent of 45 days. If the
                    non-performance lasts for more than 45 days, then the party not affected by such cause shall have
                    the right to terminate this Agreement effective upon delivery of a written notice of such
                    termination to the non performing party.
                  </p>
                </div>

                {/* Section R - Termination */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">R) Termination</h4>
                  <p className="mb-2 sm:mb-3 font-semibold text-xs sm:text-sm md:text-base break-words">1. This Agreement may be terminated by:</p>
                  <ol className="list-[lower-roman] pl-4 sm:pl-6 space-y-1 sm:space-y-2 mb-3 sm:mb-4 text-xs sm:text-sm md:text-base">
                    <li>The Client in writing at any time prior to collection of the sample.</li>
                    <li>Transcell if it has exercised its rights to refuse Storage of the Specimen/s.</li>
                    <li>
                      Transcell, if the sample is either non processable and/or non storable, including if the sample is
                      not delivered to Transcell in accordance with Clause 'C' and Clause 'D' above.
                    </li>
                    <li>
                      Transcell, if any payments to be made by the Client to Transcell under the Agreement has become
                      due and payable and the Client has not paid the same within 14 days of such payment becoming so
                      due and payable.
                    </li>
                    <li>Mutual agreement of both the parties in writing; or</li>
                    <li>Either party upon serving a prior written notice of 60 days.</li>
                  </ol>
                  <ol className="list-decimal pl-4 sm:pl-6 space-y-1 sm:space-y-2 text-xs sm:text-sm md:text-base" start={2}>
                    <li>
                      If this Agreement is terminated by the Client in terms of 'R.1(i)' above or by Transcell in terms
                      of Clause 'R.1(iv)' above, the Client shall not be entitled to receive any refund of any amounts
                      paid to Transcell.
                    </li>
                    <li>
                      In the event this Agreement is terminated by Transcell in terms of Clause 'R.1(ii)', or by Client
                      in terms of Clause 'R.1(i)' above, the refund of the fees shall be in accordance with Clause 'P'
                      hereof.
                    </li>
                    <li>
                      Upon termination, the Client hereby agrees and confirms that it shall release all its rights and
                      shall waive all its claims against Transcell and agrees Transcell shall have no liability
                      whatsoever to the Client.
                    </li>
                    <li>
                      Upon termination Transcell shall be entitled to dispose of the sample (as applicable) in the
                      manner it deems fit and proper. Notwithstanding aforesaid, and if the Client is in default in
                      payment, Transcell shall also have the right, in its sole discretion, to utilize, donate for
                      transplant or research or otherwise dispose of the Products in any manner it deems fit with
                      written notice of 30 days to the Client at the last known address recorded with Transcell.
                    </li>
                  </ol>
                </div>

                {/* Section S - Notices */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">S) Notices</h4>
                  <ol className="list-[lower-roman] pl-4 sm:pl-6 space-y-1 sm:space-y-2 text-xs sm:text-sm md:text-base">
                    <li>
                      All notices shall be in writing signed by the person giving it and may be served by hand delivery,
                      prepaid recorded delivery or registered post addressed as follows:
                    </li>
                    <li>
                      If to the Client: Address given in the Enrollment and Consent Form duly signed by the Client or
                      any change of address thereafter notified to Transcell.
                    </li>
                    <li>
                      If to Transcell, located at ALEAP Industrial Estate, Plot No: 64, Road No. 5, ALEAP Industrial Estate, Pragathi Nagar,
                      Hyderabad - 500 090, Telangana, INDIA or such other address thereafter notified to the Client.
                    </li>
                  </ol>
                </div>

                {/* Section T - General */}
                <div className="mt-4 sm:mt-6 md:mt-8">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 text-primary break-words">T) General</h4>
                  <ol className="list-[lower-roman] pl-4 sm:pl-6 space-y-1 sm:space-y-2 text-xs sm:text-sm md:text-base">
                    <li>
                      The invalidity or unenforceability of any term, phrase, clause, paragraph, or provisions hereof
                      shall in no way affect validity or enforcement of any other provision.
                    </li>
                    <li>
                      This Agreement sets forth the entire agreement and understanding between the parties and
                      supercedes all prior discussions, negotiations, and agreements entered into in relation to the
                      subject matter thereof. No party has relied on any representation of any other save for any
                      representation expressly set out herein.
                    </li>
                    <li>
                      Transcell reserves the rights to assign or transfer its rights and obligations hereunder to any of
                      its related entities or to any third party having equivalent preservation standards to ensure
                      safety of the sample for the committed tenure. The Client shall not assign its rights hereunder to
                      any third party except as agreed under this Agreement.
                    </li>
                    <li>
                      This Agreement may be amended only by an instrument in writing signed by duly authorized
                      representatives of each party.
                    </li>
                    <li>
                      Each party shall bear all its costs and expenses incurred in the negotiations, preparation,
                      execution and implementation of this Agreement.
                    </li>
                    <li>
                      Nothing herein shall be deemed to constitute a partnership between the parties or constitute any
                      party the agent of the other.
                    </li>
                  </ol>
                </div>

                {/* Signature Section for Memorandum */}
                <div className="mt-4 sm:mt-6 md:mt-8 bg-muted/20 p-3 sm:p-4 md:p-6 rounded-lg">
                  <p className="font-semibold mb-3 text-sm sm:text-base break-words">
                    For Transcell Biosciences Private Limited
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <div className="mt-3 sm:mt-4">
                        <Label className="text-sm sm:text-base">Authorized Signature</Label>
                        {(authorizedPersonSignature || authorizedSignatureImg) && (
                          <div className="mt-3 mb-4 flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-10 bg-white/80 rounded-lg px-4 py-3 border">
                            <div className="flex flex-col items-center">
                              <img
                                src={authorizedPersonSignature || authorizedSignatureImg}
                                alt="Authorized Signature"
                                className="border rounded-lg w-32 h-32 object-contain bg-white shadow-sm"
                              />
                              <span className="mt-2 text-[11px] font-medium text-muted-foreground tracking-wide">
                                AUTHORIZED SIGNATURE
                              </span>
                            </div>
                            {roundSealImg && (
                              <div className="flex flex-col items-center">
                                <img
                                  src={roundSealImg}
                                  alt="Company Round Seal"
                                  className="border rounded-full w-32 h-32 object-contain bg-white shadow-sm"
                                />
                                {/* <span className="mt-2 text-[11px] font-medium text-muted-foreground tracking-wide">
                                  COMPANY SEAL
                                </span> */}
                              </div>
                            )}
                          </div>
                        )}
                        <div className="border-t border-foreground mt-4 sm:mt-6 md:mt-8 pt-2">
                          <p className="text-xs sm:text-sm text-muted-foreground">Name: {authorizedPersonName}</p>
                          <p className="text-xs sm:text-sm text-muted-foreground">Designation: {authorizedPersonDesignation}</p>
                          <div className="space-y-1 mt-2">
                            <p className="text-xs sm:text-sm text-muted-foreground">Date:</p>
                            <Input
                              type="date"
                              value={authorizedPersonSignatureDate}
                              onChange={(e) => setAuthorizedPersonSignatureDate(e.target.value)}
                              max={getTodayYMD()}
                              className="h-8 text-xs sm:text-sm max-w-[220px]"
                            />
                            {/* Earlier behavior (always auto current date): */}
                            {/* <p className="text-xs sm:text-sm text-muted-foreground">Date: {getTodayYMD()}</p> */}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div>
                      <div className="mt-3 sm:mt-4">
                        <Label className="text-sm sm:text-base">Client Signature</Label>
                        {clientPartySignature && (
                          <div className="mt-3 mb-4 flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-10 bg-white/80 rounded-lg px-4 py-3 border">
                            <div className="flex flex-col items-center">
                              <img
                                src={clientPartySignature}
                                alt="Client Signature"
                                className="border rounded-lg w-32 h-32 object-contain bg-white shadow-sm"
                              />
                              <span className="mt-2 text-[11px] font-medium text-muted-foreground tracking-wide">
                                {motherSignature && clientPartySignature === motherSignature
                                  ? "MOTHER SIGNATURE"
                                  : fatherSignature && clientPartySignature === fatherSignature
                                  ? "FATHER SIGNATURE"
                                  : "CLIENT SIGNATURE"}
                              </span>
                            </div>
                          </div>
                        )}
                        {!clientPartySignature && (
                          <p className="text-xs text-muted-foreground mt-2 italic">
                            No signature uploaded yet
                          </p>
                        )}
                        <div className="border-t border-foreground mt-4 sm:mt-6 md:mt-8 pt-2">
                          <p className="text-xs sm:text-sm text-muted-foreground">
                            Name: {clientPartyName || "—"}
                          </p>
                          <div className="space-y-1 mt-2">
                            <p className="text-xs sm:text-sm text-muted-foreground">Date:</p>
                            <Input
                              type="date"
                              value={clientPartySignatureDate}
                              onChange={(e) => setClientPartySignatureDate(e.target.value)}
                              max={getTodayYMD()}
                              className="h-8 text-xs sm:text-sm max-w-[220px]"
                            />
                            {/* Earlier behavior (always auto current date): */}
                            {/* <p className="text-xs sm:text-sm text-muted-foreground">Date: {getTodayYMD()}</p> */}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Informed Consent Section */}
            <div className="border-t pt-4 sm:pt-6 md:pt-8 mt-4 sm:mt-6 md:mt-8">
              <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold mb-4 sm:mb-6 text-primary text-center break-words">INFORMED CONSENT</h3>

              <div className="prose prose-sm max-w-none space-y-4 sm:space-y-6">
                <div className="bg-accent/10 p-3 sm:p-4 md:p-6 rounded-lg">
                  <p className="mb-3 sm:mb-4 text-xs sm:text-sm md:text-base break-words">
                    I, am the mother of the unborn child ("Child") representing myself, the Child, its parents, and
                    legal guardians (collectively referred to as "the Client"). I am legally entitled to sign this
                    document on behalf of my Child and all of its parents and guardians. I authorize Transcell Biosciences
                    Pvt. Ltd. (Transcell), to process, and store the stem cells contained therein (collectively, "Cord")
                    in accordance with the Client Service Agreement executed separately.
                  </p>
                </div>



                {/* The rest of the text sections */}
                <h4 className="text-base sm:text-lg md:text-xl font-bold mt-4 sm:mt-6 md:mt-8 mb-3 sm:mb-4 text-primary break-words">
                  1) THIS CONSENT AGREEMENT CONVEYS THAT I, FULLY UNDERSTAND THE FOLLOWING:
                </h4>

                <div className="space-y-3 sm:space-y-4 pl-2 sm:pl-4">
                  <div className="mb-3 sm:mb-4">
                    <p className="font-normal text-xs sm:text-sm md:text-base break-words">
                      <strong>A:</strong> That the Scell Care offers storage for stem cells contained in my child's Cord.
                      The Cord sample will be uniquely identified and stored at a cryogenic storage facility. Transcell
                      will retrieve these cells at my request in accordance with the Client Service Agreement.
                    </p>
                  </div>

                  <div className="mb-4">
                    <p className="font-normal">
                      <strong>B:</strong> That it is not possible to determine whether my child will develop a disease
                      in the future which can be treated by these cells.
                    </p>
                  </div>

                  <div className="mb-4">
                    <p className="font-normal">
                      <strong>C:</strong> That a maternal blood sample is required and consent to such sample being
                      taken. The maternal blood sample will be tested for hepatitis, HIV (the virus that causes AIDS),
                      and certain other infectious diseases, utilizing blood donor screening tests kits. I consent to
                      the performance of tests on all the blood samples collected/received by Transcell which in the
                      opinion of Transcell thinks fit. Transcell will store part of this blood sample indefinitely for
                      the purpose of possible future tests. These tests may include but are not limited to quality
                      control tests, repeat infectious disease testing, genetic testing or tests not yet determined. In
                      the event that such tests become necessary Transcell will inform me of the required test(s) prior
                      to performing the test(s) and my informed consent for the testing will be obtained. I hereby
                      consent to Transcell's disclosure of the results of my blood test to my obstetrician, to any other
                      Cord storage facility to which I have authorized transfer of the stem cell units, to the
                      transplantation service in the event the unit is released for use, and to any government agency to
                      which Transcell may be required to report such results under applicable law and regulations. The
                      results and medical records will not be disclosed to any other person without my prior written
                      consent except as specifically provided herein under this Informed Consent.
                    </p>
                  </div>

                  <div className="mb-4">
                    <p className="font-normal">
                      <strong>D:</strong> That if the maternal blood tests are positive for HIV, hepatitis or certain
                      other infections, the Cord may be ineligible for storage. Transcell will notify the Client or the
                      Client's doctor of any positive or abnormal test results.
                    </p>
                  </div>
                </div>

                <h4 className="text-base sm:text-lg md:text-xl font-bold mt-4 sm:mt-6 md:mt-8 mb-3 sm:mb-4 text-primary break-words">2) COLLECTION OF SAMPLE</h4>

                <div className="space-y-3 sm:space-y-4 pl-2 sm:pl-4">
                  <div className="mb-3 sm:mb-4">
                    <p className="font-normal text-xs sm:text-sm md:text-base break-words">
                      <strong>A:</strong> That there is no guarantee my Child will ever need these stored units.
                    </p>
                  </div>

                  <div className="mb-4">
                    <p className="font-normal">
                      <strong>B:</strong> I understand that, under normal circumstances, collection should cause me no
                      discomfort or pain or interfere with the birthing process.
                    </p>
                  </div>

                  <div className="mb-4">
                    <p className="font-normal">
                      <strong>C:</strong> That should the sample not be collected a processing fee will not be charged
                      but the collection kit with contents must be returned within 25 days to Transcell for appropriate
                      disposal, otherwise a fee of INR 10,000 will be charged.
                    </p>
                  </div>

                  <div className="mb-4">
                    <p className="font-normal">
                      <strong>D:</strong> There is no way of knowing if the sample can be stored until it is processed
                      at Transcell's laboratory. If the sample is questionable or test results unavailable, an attempt
                      will be made to contact me and determine my instructions as to the disposition of the sample.
                      Transcell maintains the right to reject any sample due to low quantity, viral or bacterial
                      contamination and lack of test results or late delivery/quality compromised.
                    </p>
                  </div>
                </div>

                <h4 className="text-base sm:text-lg md:text-xl font-bold mt-4 sm:mt-6 md:mt-8 mb-3 sm:mb-4 text-primary break-words">3) USE OF STORED UNIT</h4>
                <div className="mb-3 sm:mb-4">
                  <p className="font-normal text-xs sm:text-sm md:text-base break-words">
                    I UNDERSTAND that the decision to use or not to use the stem cells stored under the Scell Care
                    service is strictly between me and my physician.
                  </p>
                </div>

                <h4 className="text-base sm:text-lg md:text-xl font-bold mt-4 sm:mt-6 md:mt-8 mb-3 sm:mb-4 text-primary break-words">4) RIGHTS TO SAMPLE</h4>
                <div className="mb-3 sm:mb-4">
                  <p className="font-normal text-xs sm:text-sm md:text-base break-words">
                    Subject to Transcell's rights to deal with the sample in the case of non-payment of fees, the Client
                    shall not have control of the sample. Upon the Child to whom the sample relates reaching the age of
                    majority, Transcell will recognize any legal claims made by the Child for the sample so long as this
                    agreement and the Service Agreement are in effect. If the Service Agreement is terminated or expires
                    and the Client has not requested that the sample be retrieved or destroyed, the sample shall become
                    the property of Transcell and Transcell shall be free to do what it chooses with the sample
                    including, but not limited to, donating the sample to a public bank or destroying it. In the event
                    Transcell determines the sample is ineligible for storage, it will notify the Client and request
                    instructions regarding the disposition of the sample. If the Client has not consented for the
                    removal of the sample that is ineligible for storage from Transcell's facility within sixty (60)
                    days of being notified of its ineligibility for storage, Transcell may dispose of sample or destroy
                    it.
                  </p>
                </div>

                <h4 className="text-base sm:text-lg md:text-xl font-bold mt-4 sm:mt-6 md:mt-8 mb-3 sm:mb-4 text-primary break-words">5) TRANSCELL SERVICE AGREEMENT</h4>
                <div className="mb-3 sm:mb-4">
                  <p className="font-normal text-xs sm:text-sm md:text-base break-words">
                    I agree to pay Transcell all fees required for the Scell Care service as outlined in the service
                    agreement between Transcell and the Client (the "Service Agreement"). In the event I default on any
                    on any payments, Transcell will mail a letter to my last address on file providing me with a 14 days
                    period to make the payment. If I do not make the payment within the 14 days period from the date of
                    notification, Transcell may terminate the Service Agreement and the sample will become the property
                    of Transcell. Upon termination of the Service Agreement by Transcell, Transcell will have no further
                    obligations to the Client.
                  </p>
                </div>

                <h4 className="text-base sm:text-lg md:text-xl font-bold mt-4 sm:mt-6 md:mt-8 mb-3 sm:mb-4 text-primary break-words">6) LIMITED LIABILITY OF TRANSCELL</h4>
                <div className="mb-3 sm:mb-4">
                  <p className="font-normal text-xs sm:text-sm md:text-base break-words">
                    In consideration for Transcell agreeing to process and store the sample, I hereby for myself, the
                    birth father and my Child and for our respective guardians and other legal representatives, heirs
                    and estates, irrevocably and unconditionally release and discharge Transcell and its processing
                    laboratory and their respective shareholders, directors, officers, employees, agents,
                    representatives, and affiliates and their respective legal representatives, estates, successors and
                    assigns, from and against any and all claims, causes of action or rights, known and unknown, that
                    may arise from or relate to the activities and services described in this Informed Consent and the
                    accompanying Service Agreement. Without limiting the foregoing, I further acknowledge that Transcell
                    is not responsible in any way for the actions of others including my physician and/or nurse, the
                    birthing hospital or medical facility, government regulations staff of the hospital or medical
                    facility, laboratory staff, and transporters of the sample. I understand that by agreeing to this
                    release from liability I am giving up rights that I might otherwise have now or in the future to
                    seek money damages or other remedies or relief from Transcell, its affiliates, and other persons.
                  </p>
                </div>

                <h4 className="text-base sm:text-lg md:text-xl font-bold mt-4 sm:mt-6 md:mt-8 mb-3 sm:mb-4 text-primary break-words">7) AGREEMENT TO TERMS</h4>
                <div className="mb-3 sm:mb-4">
                  <p className="font-normal text-xs sm:text-sm md:text-base break-words">
                    I UNDERSTAND that by signing this Informed Consent that I am agreeing to be legally bound by the
                    terms of this agreement. At all times, this Informed Consent shall be read in conjunction with the
                    Service Agreement. I Certify that I understand the risks and benefits of listed sample collection
                    and storage, that I have read the preceding or it has been read to me, that I understand its
                    contents and that any questions I have pertaining to this Informed Consent and the Service Agreement
                    have been answered.
                  </p>
                </div>

                <div className="bg-primary/5 p-3 sm:p-4 md:p-6 rounded-lg mt-4 sm:mt-6 md:mt-8">
                  <p className="font-semibold mb-3 sm:mb-4 text-sm sm:text-base break-words">Final Certification:</p>
                  <p className="text-xs sm:text-sm md:text-base break-words">
                    By completing this form and providing all signatures, I certify that I have read, understood, and
                    agree to all the terms and conditions outlined in this Client Agreement, the Scell Care Memorandum,
                    and the Informed Consent.
                  </p>
                </div>
              </div>
            </div>

            {/* Privacy Policy Section */}
            <div className="border-t pt-4 sm:pt-6 md:pt-8 mt-4 sm:mt-6 md:mt-8">
              <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold mb-4 sm:mb-6 text-primary text-center break-words">Privacy Policy</h3>

              <div className="prose prose-sm max-w-none space-y-4 sm:space-y-6">
                <div className="bg-accent/10 p-3 sm:p-4 md:p-6 rounded-lg">
                  <h4 className="text-base sm:text-lg md:text-xl font-bold mb-3 sm:mb-4 break-words">Client Related</h4>

                  <div className="space-y-4 sm:space-y-6">
                    <div>
                      <h5 className="text-sm sm:text-base md:text-lg font-semibold mb-2 break-words">Consent</h5>
                      <p className="text-xs sm:text-sm md:text-base break-words">
                        Each person/client/donor/patient who agrees and enters into this agreement with Transcell
                        provided their explicit consent for us to collect, store and make available information about
                        them (including data from genetic and other assays of the samples that were collected) for
                        health-related research, and for their health to be followed over many years through medical and
                        other health-related records.
                      </p>
                    </div>

                    <div>
                      <h5 className="text-sm sm:text-base md:text-lg font-semibold mb-2 break-words">Why is the data collected</h5>
                      <p className="text-xs sm:text-sm md:text-base break-words">
                        Transcell collects your personal data in connection with the bio samples you have opted/elected
                        to process for stem cell units to cryopreserve. Biobanking/Creating Repository is a long-term
                        effort that seeks to promote health by means of facilitating studies, services that prevent
                        diseases and identify disease mechanisms and support the development of treatments and
                        diagnostics. Transcell collects samples and data only from persons who have granted consent to
                        their use by Transcell in writing.
                      </p>
                    </div>

                    <div>
                      <h5 className="text-sm sm:text-base md:text-lg font-semibold mb-2 break-words">What data is collected</h5>
                      <ul className="list-disc pl-4 sm:pl-6 space-y-1 text-xs sm:text-sm md:text-base">
                        <li>Name, personal identity related code.</li>
                        <li>Date of granting consent.</li>
                        <li>
                          Permissions specified in the Transcell consent form/client service agreement form (permission
                          to report possible incidental findings, permission to contact concerning possible further
                          sample or disease history requests).
                        </li>
                        <li>
                          Health information you have provided to Transcell (supplementary information form filled in
                          connection with granting Transcell consent).
                        </li>
                        <li>Quality, number and dates of samples stored with Transcell.</li>
                        <li>Sample acquired data from machine (phenotype, molecular, proteomics sequence raw data).</li>
                      </ul>
                    </div>

                    <div>
                      <h5 className="text-sm sm:text-base md:text-lg font-semibold mb-2 break-words">How is data obtained</h5>
                      <p className="text-xs sm:text-sm md:text-base break-words">
                        Transcell stores personal data that you have provided upon registration, in other words when you
                        signed the consent form for Transcell. If you have also filled in and submitted the information
                        form, the health information provided therein have been stored or any health checkup or test
                        conducted. In addition, data acquired of your samples from machine collected and stored.
                      </p>
                    </div>

                    <div>
                      <h5 className="text-sm sm:text-base md:text-lg font-semibold mb-2 break-words">For what purposes is data processed</h5>
                      <p className="mb-2 sm:mb-3 text-xs sm:text-sm md:text-base break-words">
                        Raw data (not the analyzed report) stored with Transcell may be used, processed, transferred or
                        disclosed for purposes of further development of applications in curing chronic diseases of
                        specific population groups. Transcell also does research, processes further (with its own
                        resources) on this data and stores to develop applications surrounding the use cases. If,
                        researchers, bio-pharmaceuticals, diagnostic and analysis laboratories (domestic and
                        international) submit an application/work order to Transcell describing the objective of the
                        intended use of the data sets, the details are disclosed while developmental activities may be
                        carried out in cooperation or independently.
                      </p>
                      <p className="mb-3">
                        Any data transferred or disclosed to a 3rd party are in a coded form, in other words removed of
                        information that may be used to identify or track the individual. Directly identifiable
                        information is removed after combining the data and before the data are disclosed for use. Data
                        that include personal identity codes will NOT be disclosed under any circumstances. In each
                        disclosure, the provided material is limited to only that necessary for conducting the
                        particular process.
                      </p>
                      <p>
                        Before the transfer or disclosure of the material, an agreement with recipient of the disclosure
                        on the use of the data, permitted use, restrictions on further disclosure to third parties, and
                        obligation clause to return the data is recorded. In cases where subcontractors are used to
                        process personal data, they are asked to employ sufficient technical and organizational measures
                        to protect personal data and sign a data processing agreement with Transcell.
                      </p>
                    </div>

                    <div>
                      <h5 className="text-sm sm:text-base md:text-lg font-semibold mb-2 break-words">How do we protect the data</h5>
                      <p className="text-xs sm:text-sm md:text-base break-words">
                        Employees of Transcell are under obligation to maintain confidentiality. Access to the filing
                        system is restricted by user credentials and permitted only to those individuals required to do
                        so due to their duties. Access to data in the filing system and the addition, editing and
                        erasure of data is restricted with access rights. Transcell stores all your data securely and to
                        the highest industry and professional standards. It undertakes regular testing of its IT systems
                        to ensure that they are robust. Transcell also commissions external experts to test the security
                        of systems. Printed documents that contain personal data are stored by Transcell in locked
                        premises with controlled access and in locked containers.
                      </p>
                      <p className="mt-3">
                        The data are disclosed only to permitted projects assessed by Transcell to be ethically
                        acceptable and trustworthy. The samples and data are disclosed to projects in a coded form to
                        ensure that all personally identifiable information on the sample and data remains undisclosed.
                        Before Transcell provides data to any external agency, all the personal identifiers are removed,
                        so that individual participant cannot be identified or contacted.
                      </p>
                    </div>

                    <div>
                      <h5 className="text-sm sm:text-base md:text-lg font-semibold mb-2 break-words">How long the data is stored by us</h5>
                      <p className="text-xs sm:text-sm md:text-base break-words">
                        Your data are stored in Transcell until further notice, and the necessity of storage is assessed
                        periodically.
                      </p>
                    </div>

                    <div>
                      <h5 className="text-sm sm:text-base md:text-lg font-semibold mb-2 break-words">
                        How can you review your data and rectify any inaccurate information
                      </h5>
                      <p className="text-xs sm:text-sm md:text-base break-words">
                        The information provided by you in the consent form and the other health questionnaire is final
                        and there will not be any instance to review and rectify at any later date.
                      </p>
                    </div>

                    <div>
                      <h5 className="text-sm sm:text-base md:text-lg font-semibold mb-2 break-words">Erasing of data or objection to use of data</h5>
                      <p className="text-xs sm:text-sm md:text-base break-words">
                        If you have consented by signing the consent form provided by Transcell at the time of
                        collection of the material, you can make no request further either with your data.
                      </p>
                    </div>

                    <div>
                      <h5 className="text-sm sm:text-base md:text-lg font-semibold mb-2 break-words">Data Protection Officer</h5>
                      <p className="text-xs sm:text-sm md:text-base break-words">
                        We have appointed a Data Protection Officer (DPO) who can be contacted with any questions or
                        concerns approach to data protection. Please write to the DPO at email address:{" "}
                        <a href="mailto:bank@tran-scell.com" className="text-primary underline">
                          bank@tran-scell.com
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t pt-4 sm:pt-6 md:pt-8 mt-4 sm:mt-6 md:mt-8">
              <h3 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold mb-4 sm:mb-6 text-primary text-center break-words">Contact Details</h3>

              <div className="prose prose-sm max-w-none space-y-4 sm:space-y-6 bg-accent/10 p-3 sm:p-4 md:p-6 rounded-lg">
                <div className="space-y-4 sm:space-y-6">
              <div>
                <h4 className="font-semibold text-sm sm:text-base md:text-lg mb-2 break-words">Registered office</h4>
                <p className="text-muted-foreground text-xs sm:text-sm md:text-base break-words">
                  8th Floor, Western Pearl, Hitech City Rd,<br />
                  Hyderabad, Telangana 500084
                </p>
              </div>
              
              <div>
                <h4 className="font-semibold text-sm sm:text-base md:text-lg mb-2 break-words">Lab Address</h4>
                <p className="text-muted-foreground text-xs sm:text-sm md:text-base break-words">
                  Plot No: 64, Rd Number 5, ALEAP Industrial Estate,<br />
                  Pragathi Nagar, Hyderabad, Telangana 500090
                </p>
              </div>
              
              <div className="space-y-2">
                <p className="text-sm"><span className="font-medium">Business Hours:</span> Mon-Fri 9:30 AM to 5:30 PM, Sat 9:30 AM to 1:00 PM</p>
                <p className="text-sm"><span className="font-medium">Email:</span> <a href="mailto:bank@tran-scell.com" className="text-primary underline">bank@tran-scell.com</a></p>
                <p className="text-sm"><span className="font-medium">Web:</span> <a href="https://www.transcell.in" target="_blank" rel="noopener noreferrer" className="text-primary underline">www.transcell.in</a></p>
                <p className="text-sm"><span className="font-medium">Customer Care:</span> +91 8985 000 888</p>
              </div>
            </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="sticky bottom-0 z-20 mt-4 w-full min-w-0 border-t bg-white/95 p-3 backdrop-blur-sm sm:bottom-4 sm:rounded-lg sm:border sm:p-4">
          <div className="flex w-full min-w-0 flex-col justify-end gap-2 sm:flex-row sm:gap-4">
          <Button variant="outline" onClick={() => navigate(`/scellcare/workflow/${id}`)} size="lg" className="w-full sm:w-auto text-sm sm:text-base">
            Cancel
          </Button>
          <Button onClick={handleSubmit} size="lg" className="w-full sm:w-auto sm:min-w-[150px] text-sm sm:text-base">
            Save Agreement
          </Button>
          </div>
        </div>
      </div>

      {/* Image Preview Modal - Updated Style */}
      <Dialog open={showImagePreview} onOpenChange={setShowImagePreview}>
        <DialogContent className="max-w-3xl max-h-[90vh] p-0 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <DialogTitle className="text-lg">Signature Preview</DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              className="ml-2"
              onClick={() => imagePreviewUrl && window.open(imagePreviewUrl, '_blank')}
              disabled={!imagePreviewUrl}
              tabIndex={-1}
              aria-label="Open in New Tab"
              style={{ marginRight: 30 }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 3h7m0 0v7m0-7L10 14m-4 0v7a2 2 0 002 2h7" /></svg>
            </Button>
          </div>
          <div className="flex-1 flex justify-center items-center bg-white px-4 pb-4">
            {imagePreviewUrl && (
              <img
                src={imagePreviewUrl}
                alt="Signature preview"
                className="max-w-full max-h-[60vh] h-auto rounded-lg shadow bg-white"
                onError={(e) => {
                  e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23f0f0f0' width='400' height='300'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-family='sans-serif' font-size='18'%3EImage not available%3C/text%3E%3C/svg%3E";
                }}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
