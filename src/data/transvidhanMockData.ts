// Comprehensive mock data for TransVidhan cases with all stages completed

export const completedCase = {
  id: 0,
  patientName: "Dr. Priya Mehta",
  patientId: "TV000",
  age: 45,
  gender: "female",
  hospital: "Apollo Cancer Centre",
  hospitalValue: "apollo",
  doctorName: "Dr. Rajesh Gupta",
  diagnosis: "Acute Lymphoblastic Leukemia (ALL)",
  enrollmentDate: "2024-12-15",
  status: "All Stages Completed",
  stage: "completed",
  
  // Donor Selection Data
  donor: {
    isAllogenic: true,
    donorName: "Amit Mehta",
    relation: "Sibling",
    hlaDetails: "10/10 HLA Match - A*02:01, B*44:02, C*05:01, DRB1*07:01, DQB1*02:02",
    contactInfo: "+91-9876543210",
  },
  
  // Work Orders & Payment Data
  workOrders: {
    cellFractions: ["msc", "nk", "tregs", "cd34"],
    cellFractionsNames: ["Mesenchymal Stem Cells (MSC)", "Natural Killer (NK) Cells", "Regulatory T Cells (Tregs)", "CD34+ Stem Cells"],
    stageOfApplication: "during-hsct",
    amount: "850000",
    paymentMethod: "bank-transfer",
    paymentStatus: "completed",
    paymentDate: "2024-12-20",
    invoiceNumber: "INV-2024-000",
  },
  
  // Sample Collection & Tracking Data
  sampleTracking: {
    collectionType: "peripheral-blood",
    collectionCenter: "apollo",
    collectionCenterName: "Apollo Cancer Centre",
    collectionDate: "2024-12-22",
    collectionTime: "09:30",
    numberOfBags: "4",
    coldChainPartner: "marken",
    coldChainPartnerName: "Marken Logistics",
    trackingId: "TRK20241222",
  },
  
  // Sample Processing Data
  processing: {
    stages: [
      {
        id: 1,
        title: "Sample Reception & Quality Check",
        status: "completed",
        timestamp: "2024-12-22 14:45",
      },
      {
        id: 2,
        title: "Cell Isolation & Enrichment",
        status: "completed",
        timestamp: "2024-12-23 10:30",
      },
      {
        id: 3,
        title: "GMP Processing",
        status: "completed",
        timestamp: "2024-12-24 16:20",
      },
      {
        id: 4,
        title: "Quality Control & Testing",
        status: "completed",
        timestamp: "2024-12-26 11:15",
      },
      {
        id: 5,
        title: "Final Product Formulation",
        status: "completed",
        timestamp: "2024-12-27 09:00",
      },
    ],
    productReportUploaded: true,
    coaNumber: "COA-2024-000-HSCT",
  },
  
  // Product Shipment Data
  shipment: {
    courierPartner: "dhl",
    courierPartnerName: "DHL Express",
    trackingId: "SHIP20241228",
    shipmentDate: "2024-12-28",
    deliveryStatus: "delivered",
  },
  
  // Application Details
  application: {
    dateOfApplication: "2024-12-29",
    infusionDetails: "IV infusion of CD34+ cells (5x10^6/kg), MSC and NK cells via peripheral line",
    responsibleDoctor: "Dr. Rajesh Gupta",
    facility: "apollo",
    facilityName: "Apollo Cancer Centre",
  },
  
  // Follow-up Data
  followUps: {
    first: {
      followUpDate: "2025-01-05",
      observations: "Patient showing good engraftment signs. No immediate adverse reactions. WBC count improving. Temperature stable at 37.2°C. Patient reports mild fatigue but overall feeling better.",
      testResults: "WBC: 2.8 x10^9/L (improving), Platelets: 45 x10^9/L, Hemoglobin: 9.2 g/dL, No signs of GVHD",
      prescriptions: "Continue immunosuppressants (Tacrolimus 2mg BD), Prophylactic antibiotics, Nutritional supplements",
      additionalFractions: "Consider additional Tregs for GVHD prevention if any signs appear",
    },
    second: {
      followUpDate: "2025-01-12",
      observations: "Significant improvement in blood counts. Patient ambulating well. Appetite returning. No fever or infections detected. Mild skin rash resolved with topical treatment.",
      testResults: "WBC: 4.5 x10^9/L (normal range), Platelets: 125 x10^9/L, Hemoglobin: 11.1 g/dL, Chimerism analysis: 95% donor cells",
      prescriptions: "Taper immunosuppressants gradually, Continue prophylactic antimicrobials for 3 more weeks",
      additionalFractions: "",
    },
    third: {
      followUpDate: "2025-01-19",
      observations: "Excellent recovery progress. Patient discharged to home care. Full blood count recovery achieved. No complications. Quality of life significantly improved. Patient able to perform daily activities independently.",
      testResults: "WBC: 5.2 x10^9/L (normal), Platelets: 180 x10^9/L (normal), Hemoglobin: 12.8 g/dL (normal), Complete donor chimerism confirmed",
      prescriptions: "Continue reduced dose immunosuppressants, Monthly follow-up for next 6 months, Standard vitamin supplements",
      additionalFractions: "",
      nextVisitRecommendation: "1 month follow-up, then quarterly for next year",
    },
  },
};

export const activeCases = [
  {
    id: 1,
    patientName: "Rajesh Kumar",
    patientId: "TV001",
    hospital: "Apollo Cancer Centre",
    diagnosis: "Acute Myeloid Leukemia",
    enrollmentDate: "2025-01-10",
    status: "Sample Collection",
    stage: "sample-tracking",
  },
  {
    id: 2,
    patientName: "Anjali Sharma",
    patientId: "TV002",
    hospital: "Tata Memorial Hospital",
    diagnosis: "Multiple Myeloma",
    enrollmentDate: "2025-01-08",
    status: "Processing",
    stage: "sample-processing",
  },
  {
    id: 3,
    patientName: "Suresh Patel",
    patientId: "TV003",
    hospital: "Fortis Cancer Institute",
    diagnosis: "Lymphoma",
    enrollmentDate: "2025-01-05",
    status: "Product Shipped",
    stage: "product-shipment",
  },
];
