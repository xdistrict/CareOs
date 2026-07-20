const fs = require('fs');

const origStr = `[{id:"dt-hem-1",code:"CBC",name:"Complete Blood Count (CBC)",category:"Hematology",department:"Pathology",type:"Pathology",sampleType:"Whole Blood (EDTA)",price:350,isActive:!0,parameters:[{name:"Hemoglobin (Hb)",unit:"g/dL",referenceRange:"13.5 - 17.5"},{name:"Total WBC Count",unit:"cells/cumm",referenceRange:"4000 - 11000"},{name:"Platelet Count",unit:"lacs/cumm",referenceRange:"1.5 - 4.5"},{name:"Reticulocyte Count",unit:"%",referenceRange:"0.5 - 1.5"}]},{id:"dt-hem-2",code:"ESR",name:"Erythrocyte Sedimentation Rate",category:"Hematology",department:"Pathology",type:"Pathology",sampleType:"Whole Blood (EDTA)",price:150,isActive:!0,parameters:[{name:"ESR",unit:"mm/hr",referenceRange:"0 - 15"}]},{id:"dt-hem-3",code:"BG",name:"Blood Group",category:"Hematology",department:"Pathology",type:"Pathology",sampleType:"Whole Blood",price:200,isActive:!0,parameters:[{name:"Blood Group",unit:"",referenceRange:"N/A"}]},{id:"dt-hem-4",code:"COOMBS",name:"Coombs Test",category:"Hematology",department:"Pathology",type:"Pathology",sampleType:"Whole Blood",price:400,isActive:!0,parameters:[{name:"Coombs",unit:"",referenceRange:"Negative"}]},{id:"dt-bio-1",code:"FBS",name:"Fasting Blood Sugar (FBS)",category:"Biochemistry",department:"Pathology",type:"Pathology",sampleType:"Plasma",price:100,isActive:!0,parameters:[{name:"Fasting Blood Sugar",unit:"mg/dL",referenceRange:"70 - 100"}]},{id:"dt-bio-2",code:"PPBS",name:"Post Prandial Blood Sugar",category:"Biochemistry",department:"Pathology",type:"Pathology",sampleType:"Plasma",price:100,isActive:!0,parameters:[{name:"PPBS",unit:"mg/dL",referenceRange:"< 140"}]},{id:"dt-bio-3",code:"RBS",name:"Random Blood Sugar",category:"Biochemistry",department:"Pathology",type:"Pathology",sampleType:"Plasma",price:100,isActive:!0,parameters:[{name:"RBS",unit:"mg/dL",referenceRange:"80 - 140"}]},{id:"dt-bio-4",code:"HBA1C",name:"HbA1c",category:"Biochemistry",department:"Pathology",type:"Pathology",sampleType:"Whole Blood",price:450,isActive:!0,parameters:[{name:"HbA1c",unit:"%",referenceRange:"4.0 - 5.6"}]},{id:"dt-bio-5",code:"LIPID",name:"Lipid Profile",category:"Biochemistry",department:"Pathology",type:"Pathology",sampleType:"Serum",price:600,isActive:!0,parameters:[{name:"Total Cholesterol",unit:"mg/dL",referenceRange:"< 200"},{name:"HDL",unit:"mg/dL",referenceRange:"> 40"},{name:"LDL",unit:"mg/dL",referenceRange:"< 100"}]},{id:"dt-bio-6",code:"LFT",name:"Liver Function Test (LFT)",category:"Biochemistry",department:"Pathology",type:"Pathology",sampleType:"Serum",price:700,isActive:!0,parameters:[{name:"Bilirubin Total",unit:"mg/dL",referenceRange:"0.2 - 1.2"},{name:"SGOT (AST)",unit:"U/L",referenceRange:"< 40"},{name:"SGPT (ALT)",unit:"U/L",referenceRange:"< 41"},{name:"Albumin",unit:"g/dL",referenceRange:"3.5 - 5.5"},{name:"Globulin",unit:"g/dL",referenceRange:"2.0 - 3.5"},{name:"ALP",unit:"U/L",referenceRange:"40 - 129"},{name:"GGT",unit:"U/L",referenceRange:"8 - 61"}]},{id:"dt-bio-7",code:"RFT",name:"Renal Function Test (RFT)",category:"Biochemistry",department:"Pathology",type:"Pathology",sampleType:"Serum",price:650,isActive:!0,parameters:[{name:"Serum Creatinine",unit:"mg/dL",referenceRange:"0.6 - 1.2"},{name:"Blood Urea",unit:"mg/dL",referenceRange:"15 - 40"},{name:"Uric Acid",unit:"mg/dL",referenceRange:"3.5 - 7.2"}]},{id:"dt-bio-8",code:"ELECTRO",name:"Electrolytes (Na/K/Cl)",category:"Biochemistry",department:"Pathology",type:"Pathology",sampleType:"Serum",price:400,isActive:!0,parameters:[{name:"Sodium",unit:"mEq/L",referenceRange:"135 - 145"},{name:"Potassium",unit:"mEq/L",referenceRange:"3.5 - 5.1"},{name:"Chloride",unit:"mEq/L",referenceRange:"98 - 107"}]},{id:"dt-bio-9",code:"MIN",name:"Calcium/Magnesium/Phosphorus",category:"Biochemistry",department:"Pathology",type:"Pathology",sampleType:"Serum",price:500,isActive:!0,parameters:[{name:"Calcium",unit:"mg/dL",referenceRange:"8.5 - 10.5"},{name:"Magnesium",unit:"mg/dL",referenceRange:"1.7 - 2.2"},{name:"Phosphorus",unit:"mg/dL",referenceRange:"2.5 - 4.5"}]},{id:"dt-thy-1",code:"TFT",name:"Thyroid Function Test (TFT)",category:"Thyroid",department:"Pathology",type:"Pathology",sampleType:"Serum",price:800,isActive:!0,parameters:[{name:"T3",unit:"ng/dL",referenceRange:"80 - 200"},{name:"T4",unit:"ug/dL",referenceRange:"5.1 - 14.1"},{name:"TSH",unit:"uIU/mL",referenceRange:"0.27 - 4.2"}]},{id:"dt-coa-1",code:"PT",name:"Prothrombin Time (PT/INR)",category:"Coagulation",department:"Pathology",type:"Pathology",sampleType:"Citrated Plasma",price:300,isActive:!0,parameters:[{name:"PT",unit:"sec",referenceRange:"11 - 15"},{name:"INR",unit:"",referenceRange:"0.8 - 1.2"}]},{id:"dt-coa-2",code:"APTT",name:"APTT",category:"Coagulation",department:"Pathology",type:"Pathology",sampleType:"Citrated Plasma",price:400,isActive:!0,parameters:[{name:"APTT",unit:"sec",referenceRange:"25 - 35"}]},{id:"dt-coa-3",code:"DDIMER",name:"D-Dimer",category:"Coagulation",department:"Pathology",type:"Pathology",sampleType:"Citrated Plasma",price:1200,isActive:!0,parameters:[{name:"D-Dimer",unit:"ng/mLFEU",referenceRange:"< 500"}]}]`;

let originalArray = eval(origStr);

// Add the new tests
const tests = [
  // 1. Blood Tests - Routine
  { code: 'CBC', name: 'Complete Blood Count (CBC)', category: 'Blood Tests - Routine', sampleType: 'Whole Blood (EDTA)', price: 350, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'ESR', name: 'ESR', category: 'Blood Tests - Routine', sampleType: 'Whole Blood (EDTA)', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'PSMEAR', name: 'Peripheral Smear', category: 'Blood Tests - Routine', sampleType: 'Whole Blood', price: 200, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'BGRH', name: 'Blood Group + Rh', category: 'Blood Tests - Routine', sampleType: 'Whole Blood (EDTA)', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },

  // 2. Diabetes Tests
  { code: 'FBS', name: 'Fasting Blood Sugar (FBS)', category: 'Diabetes Tests', sampleType: 'Plasma (Fluoride)', price: 100, turnaroundTime: '12 Hours', fastingRequired: true },
  { code: 'PPBS', name: 'Post Prandial Blood Sugar (PPBS)', category: 'Diabetes Tests', sampleType: 'Plasma (Fluoride)', price: 100, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'RBS', name: 'Random Blood Sugar (RBS)', category: 'Diabetes Tests', sampleType: 'Plasma (Fluoride)', price: 100, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'HBA1C', name: 'HbA1c', category: 'Diabetes Tests', sampleType: 'Whole Blood (EDTA)', price: 450, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'INS-F', name: 'Insulin (Fasting)', category: 'Diabetes Tests', sampleType: 'Serum', price: 600, turnaroundTime: '24 Hours', fastingRequired: true },
  { code: 'INS-PP', name: 'Insulin (Post Meal)', category: 'Diabetes Tests', sampleType: 'Serum', price: 600, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'C-PEP', name: 'C-Peptide', category: 'Diabetes Tests', sampleType: 'Serum', price: 800, turnaroundTime: '48 Hours', fastingRequired: true },

  // 3. Thyroid Profile
  { code: 'T3', name: 'T3', category: 'Thyroid Profile', sampleType: 'Serum', price: 250, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'T4', name: 'T4', category: 'Thyroid Profile', sampleType: 'Serum', price: 250, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'TSH', name: 'TSH', category: 'Thyroid Profile', sampleType: 'Serum', price: 300, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'FT3', name: 'Free T3 (FT3)', category: 'Thyroid Profile', sampleType: 'Serum', price: 400, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'FT4', name: 'Free T4 (FT4)', category: 'Thyroid Profile', sampleType: 'Serum', price: 400, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'ATPO', name: 'Anti-TPO', category: 'Thyroid Profile', sampleType: 'Serum', price: 1200, turnaroundTime: '48 Hours', fastingRequired: false },
  { code: 'ATG', name: 'Anti-TG', category: 'Thyroid Profile', sampleType: 'Serum', price: 1200, turnaroundTime: '48 Hours', fastingRequired: false },

  // 4. Lipid Profile
  { code: 'TCHOL', name: 'Total Cholesterol', category: 'Lipid Profile', sampleType: 'Serum', price: 200, turnaroundTime: '24 Hours', fastingRequired: true },
  { code: 'HDL', name: 'HDL', category: 'Lipid Profile', sampleType: 'Serum', price: 200, turnaroundTime: '24 Hours', fastingRequired: true },
  { code: 'LDL', name: 'LDL', category: 'Lipid Profile', sampleType: 'Serum', price: 200, turnaroundTime: '24 Hours', fastingRequired: true },
  { code: 'VLDL', name: 'VLDL', category: 'Lipid Profile', sampleType: 'Serum', price: 200, turnaroundTime: '24 Hours', fastingRequired: true },
  { code: 'TG', name: 'Triglycerides', category: 'Lipid Profile', sampleType: 'Serum', price: 200, turnaroundTime: '24 Hours', fastingRequired: true },
  { code: 'CHOL-RAT', name: 'Cholesterol Ratio', category: 'Lipid Profile', sampleType: 'Serum', price: 100, turnaroundTime: '24 Hours', fastingRequired: true },

  // 5. Liver Function Test (LFT)
  { code: 'BIL-T', name: 'Bilirubin Total', category: 'Liver Function Test (LFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'BIL-D', name: 'Bilirubin Direct', category: 'Liver Function Test (LFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'BIL-I', name: 'Bilirubin Indirect', category: 'Liver Function Test (LFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'SGOT', name: 'SGOT (AST)', category: 'Liver Function Test (LFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'SGPT', name: 'SGPT (ALT)', category: 'Liver Function Test (LFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'ALP', name: 'ALP', category: 'Liver Function Test (LFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'GGT', name: 'GGT', category: 'Liver Function Test (LFT)', sampleType: 'Serum', price: 250, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'TPROT', name: 'Total Protein', category: 'Liver Function Test (LFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'ALB', name: 'Albumin', category: 'Liver Function Test (LFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'GLO', name: 'Globulin', category: 'Liver Function Test (LFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'AGRAT', name: 'A:G Ratio', category: 'Liver Function Test (LFT)', sampleType: 'Serum', price: 100, turnaroundTime: '24 Hours', fastingRequired: false },

  // 6. Kidney Function Test (KFT/RFT)
  { code: 'UREA', name: 'Urea', category: 'Kidney Function Test (KFT/RFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'CREAT', name: 'Creatinine', category: 'Kidney Function Test (KFT/RFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'BUN', name: 'Blood Urea Nitrogen (BUN)', category: 'Kidney Function Test (KFT/RFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'UA', name: 'Uric Acid', category: 'Kidney Function Test (KFT/RFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'NA', name: 'Sodium', category: 'Kidney Function Test (KFT/RFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'K', name: 'Potassium', category: 'Kidney Function Test (KFT/RFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'CL', name: 'Chloride', category: 'Kidney Function Test (KFT/RFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'CA', name: 'Calcium', category: 'Kidney Function Test (KFT/RFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'PHOS', name: 'Phosphorus', category: 'Kidney Function Test (KFT/RFT)', sampleType: 'Serum', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },

  // 7. Vitamins & Minerals
  { code: 'VITD3', name: 'Vitamin D3', category: 'Vitamins & Minerals', sampleType: 'Serum', price: 1200, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'VITB12', name: 'Vitamin B12', category: 'Vitamins & Minerals', sampleType: 'Serum', price: 1000, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'FOL', name: 'Folate', category: 'Vitamins & Minerals', sampleType: 'Serum', price: 800, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'FE', name: 'Iron', category: 'Vitamins & Minerals', sampleType: 'Serum', price: 300, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'TIBC', name: 'TIBC', category: 'Vitamins & Minerals', sampleType: 'Serum', price: 350, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'FERR', name: 'Ferritin', category: 'Vitamins & Minerals', sampleType: 'Serum', price: 500, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'MG', name: 'Magnesium', category: 'Vitamins & Minerals', sampleType: 'Serum', price: 300, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'ZN', name: 'Zinc', category: 'Vitamins & Minerals', sampleType: 'Serum', price: 400, turnaroundTime: '24 Hours', fastingRequired: false },

  // 8. Cardiac Tests
  { code: 'TROPI', name: 'Troponin I', category: 'Cardiac Tests', sampleType: 'Serum', price: 1200, turnaroundTime: '4 Hours', fastingRequired: false },
  { code: 'TROPT', name: 'Troponin T', category: 'Cardiac Tests', sampleType: 'Serum', price: 1200, turnaroundTime: '4 Hours', fastingRequired: false },
  { code: 'CKMB', name: 'CK-MB', category: 'Cardiac Tests', sampleType: 'Serum', price: 500, turnaroundTime: '6 Hours', fastingRequired: false },
  { code: 'BNP', name: 'BNP', category: 'Cardiac Tests', sampleType: 'Serum', price: 1500, turnaroundTime: '6 Hours', fastingRequired: false },
  { code: 'NT-PROBNP', name: 'NT-proBNP', category: 'Cardiac Tests', sampleType: 'Serum', price: 1800, turnaroundTime: '6 Hours', fastingRequired: false },
  { code: 'CRP-C', name: 'CRP', category: 'Cardiac Tests', sampleType: 'Serum', price: 350, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'HS-CRP', name: 'hs-CRP', category: 'Cardiac Tests', sampleType: 'Serum', price: 500, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'HCY', name: 'Homocysteine', category: 'Cardiac Tests', sampleType: 'Serum', price: 900, turnaroundTime: '24 Hours', fastingRequired: true },

  // 9. Hormone Profile
  { code: 'CORT', name: 'Cortisol', category: 'Hormone Profile', sampleType: 'Serum', price: 600, turnaroundTime: '24 Hours', fastingRequired: true },
  { code: 'PRL', name: 'Prolactin', category: 'Hormone Profile', sampleType: 'Serum', price: 500, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'FSH', name: 'FSH', category: 'Hormone Profile', sampleType: 'Serum', price: 500, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'LH', name: 'LH', category: 'Hormone Profile', sampleType: 'Serum', price: 500, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'TESTO', name: 'Testosterone', category: 'Hormone Profile', sampleType: 'Serum', price: 650, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'E2', name: 'Estrogen', category: 'Hormone Profile', sampleType: 'Serum', price: 650, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'PROG', name: 'Progesterone', category: 'Hormone Profile', sampleType: 'Serum', price: 550, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'AMH', name: 'AMH', category: 'Hormone Profile', sampleType: 'Serum', price: 1500, turnaroundTime: '24 Hours', fastingRequired: false },

  // 10. Infection Tests
  { code: 'DENG-NS1', name: 'Dengue NS1', category: 'Infection Tests', sampleType: 'Serum', price: 600, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'DENG-IGG', name: 'Dengue IgG', category: 'Infection Tests', sampleType: 'Serum', price: 500, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'DENG-IGM', name: 'Dengue IgM', category: 'Infection Tests', sampleType: 'Serum', price: 500, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'MALARIA', name: 'Malaria', category: 'Infection Tests', sampleType: 'Whole Blood', price: 200, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'WIDAL', name: 'Widal', category: 'Infection Tests', sampleType: 'Serum', price: 250, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'TYPHIDOT', name: 'Typhidot', category: 'Infection Tests', sampleType: 'Serum', price: 400, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'HEPA', name: 'Hepatitis A', category: 'Infection Tests', sampleType: 'Serum', price: 600, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'HEPB', name: 'Hepatitis B', category: 'Infection Tests', sampleType: 'Serum', price: 600, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'HEPC', name: 'Hepatitis C', category: 'Infection Tests', sampleType: 'Serum', price: 600, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'HIV', name: 'HIV 1 & 2', category: 'Infection Tests', sampleType: 'Serum', price: 500, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'VDRL', name: 'VDRL', category: 'Infection Tests', sampleType: 'Serum', price: 200, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'COVID-PCR', name: 'COVID RT-PCR', category: 'Infection Tests', sampleType: 'Swab', price: 800, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'COVID-AB', name: 'COVID Antibody', category: 'Infection Tests', sampleType: 'Serum', price: 500, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'CRP-I', name: 'CRP', category: 'Infection Tests', sampleType: 'Serum', price: 350, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'PCT', name: 'Procalcitonin', category: 'Infection Tests', sampleType: 'Serum', price: 1800, turnaroundTime: '12 Hours', fastingRequired: false },

  // 11. Urine Tests
  { code: 'UR-ROUTINE', name: 'Urine Routine', category: 'Urine Tests', sampleType: 'Urine', price: 150, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'UR-MICRO', name: 'Urine Microscopy', category: 'Urine Tests', sampleType: 'Urine', price: 100, turnaroundTime: '12 Hours', fastingRequired: false },
  { code: 'UR-MALB', name: 'Urine Microalbumin', category: 'Urine Tests', sampleType: 'Urine', price: 400, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'UR-CULT', name: 'Urine Culture', category: 'Urine Tests', sampleType: 'Urine', price: 500, turnaroundTime: '72 Hours', fastingRequired: false },

  // 12. Stool Tests
  { code: 'ST-ROUTINE', name: 'Stool Routine', category: 'Stool Tests', sampleType: 'Stool', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'ST-MICRO', name: 'Stool Microscopy', category: 'Stool Tests', sampleType: 'Stool', price: 150, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'ST-CULT', name: 'Stool Culture', category: 'Stool Tests', sampleType: 'Stool', price: 500, turnaroundTime: '72 Hours', fastingRequired: false },
  { code: 'ST-OB', name: 'Occult Blood', category: 'Stool Tests', sampleType: 'Stool', price: 200, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'CALP', name: 'Calprotectin', category: 'Stool Tests', sampleType: 'Stool', price: 1500, turnaroundTime: '48 Hours', fastingRequired: false },

  // 13. Cancer Markers
  { code: 'PSA', name: 'PSA', category: 'Cancer Markers', sampleType: 'Serum', price: 800, turnaroundTime: '48 Hours', fastingRequired: false },
  { code: 'CA125', name: 'CA-125', category: 'Cancer Markers', sampleType: 'Serum', price: 1000, turnaroundTime: '48 Hours', fastingRequired: false },
  { code: 'CA153', name: 'CA-15.3', category: 'Cancer Markers', sampleType: 'Serum', price: 1200, turnaroundTime: '48 Hours', fastingRequired: false },
  { code: 'CEA', name: 'CEA', category: 'Cancer Markers', sampleType: 'Serum', price: 900, turnaroundTime: '48 Hours', fastingRequired: false },
  { code: 'AFP', name: 'AFP', category: 'Cancer Markers', sampleType: 'Serum', price: 900, turnaroundTime: '48 Hours', fastingRequired: false },

  // 14. Autoimmune Tests
  { code: 'ANA', name: 'ANA', category: 'Autoimmune Tests', sampleType: 'Serum', price: 700, turnaroundTime: '48 Hours', fastingRequired: false },
  { code: 'ANTI-CCP', name: 'Anti-CCP', category: 'Autoimmune Tests', sampleType: 'Serum', price: 1200, turnaroundTime: '48 Hours', fastingRequired: false },
  { code: 'RA-FACT', name: 'RA Factor', category: 'Autoimmune Tests', sampleType: 'Serum', price: 450, turnaroundTime: '24 Hours', fastingRequired: false },
  { code: 'ASO', name: 'ASO Titer', category: 'Autoimmune Tests', sampleType: 'Serum', price: 400, turnaroundTime: '24 Hours', fastingRequired: false },

  // 15. Health Packages
  { code: 'PKG-BASIC', name: 'Basic Health Checkup', category: 'Health Packages', sampleType: 'Multiple', price: 1500, turnaroundTime: '24 Hours', fastingRequired: true },
  { code: 'PKG-ADV', name: 'Advanced Health Checkup', category: 'Health Packages', sampleType: 'Multiple', price: 3000, turnaroundTime: '24 Hours', fastingRequired: true },
  { code: 'PKG-COMP', name: 'Comprehensive Health Checkup', category: 'Health Packages', sampleType: 'Multiple', price: 5000, turnaroundTime: '24 Hours', fastingRequired: true },
  { code: 'PKG-FULL', name: 'Full Body Checkup', category: 'Health Packages', sampleType: 'Multiple', price: 8000, turnaroundTime: '48 Hours', fastingRequired: true },
  { code: 'PKG-EXEC', name: 'Executive Health Checkup', category: 'Health Packages', sampleType: 'Multiple', price: 12000, turnaroundTime: '48 Hours', fastingRequired: true },

  // 16. Pre-Operative Panel
  { code: 'PRE-OP', name: 'Pre-Operative Panel', category: 'Pre-Operative Panel', sampleType: 'Multiple', price: 2500, turnaroundTime: '24 Hours', fastingRequired: true },

  // 17. Fever Panel
  { code: 'FEVER', name: 'Fever Panel', category: 'Fever Panel', sampleType: 'Multiple', price: 3500, turnaroundTime: '24 Hours', fastingRequired: false },
];

const existingCodes = new Set(originalArray.map(t => t.code));
let idCounter = 1;
for (const test of tests) {
  if (!existingCodes.has(test.code)) {
    originalArray.push({
      id: `dt-new-${idCounter++}`,
      code: test.code,
      name: test.name,
      category: test.category,
      department: 'Pathology',
      type: 'Pathology',
      sampleType: test.sampleType,
      price: test.price,
      turnaroundTime: test.turnaroundTime,
      fastingRequired: test.fastingRequired,
      isActive: true,
      parameters: []
    });
  }
}

let dbServiceContent = fs.readFileSync('src/lib/dbService.ts', 'utf8');

const newCatalogStr = 'const DEFAULT_DIAGNOSTIC_CATALOG: DiagnosticTestCatalogRecord[] = ' + JSON.stringify(originalArray, null, 2) + ';';

dbServiceContent = dbServiceContent.replace(/const DEFAULT_DIAGNOSTIC_CATALOG: DiagnosticTestCatalogRecord\[\] = \[[\s\S]*?\];/, newCatalogStr);

fs.writeFileSync('src/lib/dbService.ts', dbServiceContent);
console.log("Restored and merged successfully!");
