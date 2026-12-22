import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {stripTypeScriptTypes} from 'node:module';
import {createHash} from 'node:crypto';

// Synthetic, read-only page render. The fixture supplies the existing admitted
// legacy lifecycle shape from analysisCapabilities.test.ts. No data is written.
const base='8b0b413094701c891ee09a2563d8ee9e63d8ec62';
const baseline=execFileSync('git',['show',base+':lib/logging/translator.ts'],{encoding:'utf8'});
const file=path.resolve('lib/analysis/analysisWorkspace.test.ts');
const original=fs.readFileSync(file,'utf8');
const rows=Array.from({length:8},(_,i)=>({Time:i/2,RPM:3000+i*250,'Boost (psi)':10,'Boost Target (psi)':12,'Pedal Position (%)':95,'Wastegate (%)':60,'Boost Mean PSI':22}));
const csv=Object.keys(rows[0]).join(',')+'\n'+rows.map(r=>Object.values(r).join(',')).join('\n');
const results=[];
for(const revision of ['released-baseline','revision-2']){
  let harness=original.replace('import test from "node:test";', 'const test = (..._args: unknown[]) => {};')
    .replaceAll('import.meta.url',JSON.stringify(pathToFileURL(file).href))
    .replace('maxIat: 30 + index * 30,','avg_boost:22,max_boost:22,maxIat: 30 + index * 30,')
    .replace('authoritative_log_summary_id: null}', 'authoritative_log_summary_id: null, raw_source_storage_path: `owner/vehicle/${id}.csv`, evidence_source_availability: "unknown", evidence_lifecycle_state: "legacy_unclassified", evidence_processing_contract_version: null, evidence_processing_stage: null, evidence_processing_outcome_kind: null, evidence_logger_platform: null, evidence_processing_reason_code: null, evidence_retry_disposition: null, evidence_diagnostic_reference: null, evidence_processing_started_at: null, evidence_processing_completed_at: null}');
  if(revision==='released-baseline')harness=harness.replace('ts.transpileModule(fs.readFileSync(file, "utf8"),',`ts.transpileModule(file.replaceAll("\\\\", "/").endsWith("/lib/logging/translator.ts") ? ${JSON.stringify(baseline)} : fs.readFileSync(file, "utf8"),`);
  harness+=`
export async function inspectStored(text: string) {
  const measurements=(load("lib/analysis/analysisCapabilities.ts") as any).parseSourceMeasurements(text);
  selectedSource={state:"available",digest:"synthetic-stored-boundary",finding:"Controlled synthetic source",measurements};
  historicalN54=true;
  const before=JSON.stringify(selectedSource);
  const html=await render("N54b30");
  assert.equal(JSON.stringify(selectedSource),before);
  return {html,measurements};
}
`;
  harness=stripTypeScriptTypes(harness).replace(/from "(\.[^"\n]+)"/g,(_,relative)=>`from "${new URL(relative,pathToFileURL(file)).href}"`);
  const {inspectStored}=await import('data:text/javascript;base64,'+Buffer.from(harness).toString('base64'));
  const {html,measurements}=await inspectStored(csv);
  const title='Whole-log Average Boost (psi)',position=html.indexOf(title);
  assert(position>=0);
  const metricText=html.slice(position,position+160);
  const sourceBoost=measurements.channels.find(c=>c.key==='boost')?.values??null;
  const admitted=html.includes('Qualified stored analysis for the selected log.');
  const stored22=metricText.includes('>22.00<');
  assert(admitted&&stored22,'The existing stored-result route must really be exercised');
  if(revision==='revision-2')assert.equal(sourceBoost,null);
  else assert.deepEqual(sourceBoost,Array(8).fill(22));
  results.push({revision,sourceBoost,qualifiedStoredLabelRendered:admitted,storedAverageBoost22Rendered:stored22,metricExcerpt:metricText,htmlSha256:createHash('sha256').update(html).digest('hex')});
}
const output={recordedAt:new Date().toISOString(),synthetic:true,baseline:base,
  scope:'Existing authoritative stored-result presentation with a newly conflicted accessible source; real page and selection/provenance code, mocked read-only auth/database/source I/O',
  fixture:'BM3 boost 10 psi plus MHD Boost Mean PSI 22 psi; an owned, N54-qualified legacy authoritative summary retains average boost 22 psi',
  sourceSetSha256:JSON.parse(fs.readFileSync(new URL('./source-inputs.json',import.meta.url),'utf8')).sourceSetSha256,
  results,allAnalysisWithholdingCriterionMet:false,
  interpretation:'Fresh-source withholding passes; unchanged admitted stored-summary presentation retains 22.00 psi. This is an existing persistence boundary, with a new source-versus-stored divergence for this corrected collision. No actual subscriber record was assessed or changed.',
  disposition:'Review hold on an unconditional all-Analysis withholding/release-ready claim. No implementation, authority change, data rewrite or UI change is authorised by this verification task.'};
fs.writeFileSync(new URL('./stored-boundary.json',import.meta.url),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify(output));
