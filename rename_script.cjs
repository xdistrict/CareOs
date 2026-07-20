const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('./src', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // 1. Rename Simulated* to just *
    content = content.replace(/SimulatedPatient/g, 'PatientRecord');
    content = content.replace(/SimulatedAppointment/g, 'AppointmentRecord');
    content = content.replace(/SimulatedInvoice/g, 'InvoiceRecord');
    content = content.replace(/SimulatedPrescription/g, 'PrescriptionRecord');
    content = content.replace(/SimulatedLabReport/g, 'LabReportRecord');
    content = content.replace(/SimulatedInsuranceClaim/g, 'InsuranceClaimRecord');
    content = content.replace(/SimulatedActivity/g, 'ActivityRecord');
    content = content.replace(/SimulatedAILog/g, 'AILogRecord');
    content = content.replace(/SimulatedVoiceLog/g, 'VoiceLogRecord');
    content = content.replace(/SimulatedPromptHistory/g, 'PromptHistoryRecord');
    
    // 2. Rename dbSim -> dbService
    content = content.replace(/dbSim/g, 'dbService');
    
    // 3. Rename dbSim.ts imports if any file is pointing to it
    content = content.replace(/\/lib\/dbSim/g, '/lib/dbService');
    
    // 4. Cache names
    content = content.replace(/careos-sim-/g, 'careos-cache-');

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Updated', filePath);
    }
  }
});
