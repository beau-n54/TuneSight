import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {stripTypeScriptTypes} from 'node:module';
import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
const base='8b0b413094701c891ee09a2563d8ee9e63d8ec62';
const baseline=execFileSync('git',['show',base+':lib/logging/translator.ts'],{encoding:'utf8'});
const priorPage=execFileSync('git',['show',base+':app/dashboard/vehicles/[id]/analysis/page.tsx'],{encoding:'utf8'});
const candidate=fs.readFileSync('lib/logging/translator.ts','utf8');
const prior=JSON.parse(fs.readFileSync(new URL('./source-inputs.json',import.meta.url),'utf8'));
for(const f of prior.files)assert.equal(sha(fs.readFileSync(f.path)),f.sha256,f.path);
const file=path.resolve('lib/analysis/analysisWorkspace.test.ts');
const original=fs.readFileSync(file,'utf8');
const results=[];
const fixtures={};
for(const scenario of ['original-bm3-collision','conflicting-boost']){
  const rows=Array.from({length:8},(_,i)=>({Time:i/2,RPM:3000+i*250,'Boost (psi)':10,'Boost Target (psi)':12,'Pedal Position (%)':95,'Wastegate (%)':60,...(scenario==='conflicting-boost'?{'Boost Mean PSI':22}:{})}));
  const csv=Object.keys(rows[0]).join(',')+'\n'+rows.map(r=>Object.values(r).join(',')).join('\n');
  fixtures[scenario]={csv,sha256:sha(csv),synthetic:true};
  for(const revision of ['released-baseline','revision-2','read-time-correction']){
    let harness=original.replace('import test from "node:test";', 'const test = (..._args: unknown[]) => {};')
      .replaceAll('import.meta.url',JSON.stringify(pathToFileURL(file).href))
      .replace('maxIat: 30 + index * 30,','avg_boost:22,max_boost:22,maxIat: 30 + index * 30,')
      .replace('authoritative_log_summary_id: null}', 'authoritative_log_summary_id: null, raw_source_storage_path: `owner/vehicle/${id}.csv`, evidence_source_availability: "unknown", evidence_lifecycle_state: "legacy_unclassified", evidence_processing_contract_version: null, evidence_processing_stage: null, evidence_processing_outcome_kind: null, evidence_logger_platform: null, evidence_processing_reason_code: null, evidence_retry_disposition: null, evidence_diagnostic_reference: null, evidence_processing_started_at: null, evidence_processing_completed_at: null}');
    const page=revision==='read-time-correction'?fs.readFileSync('app/dashboard/vehicles/[id]/analysis/page.tsx','utf8'):priorPage;
    const dispatch=revision==='released-baseline'?baseline:candidate;
    harness=harness.replace('ts.transpileModule(fs.readFileSync(file, "utf8"),',`ts.transpileModule((file.replaceAll("\\\\", "/").endsWith("/lib/logging/translator.ts") ? ${JSON.stringify(dispatch)} : file.endsWith("page.tsx") ? ${JSON.stringify(page)} : fs.readFileSync(file, "utf8")) + (file.endsWith("TelemetryGraphV1.tsx") ? "\\nexport { CHARTS };" : ""),`);
    harness+=`
export async function compare(text: string, digest: string) {
  const capabilities=load("lib/analysis/analysisCapabilities.ts") as any;
  const measurements=capabilities.parseSourceMeasurements(text);
  selectedSource={state:"available",digest,finding:"Controlled synthetic source",measurements};
  historicalN54=true; declaration="N54b30";
  const sourceBefore=JSON.stringify(selectedSource);
  const storedRows=(await (query("log_summaries") as any)).data;
  const ownedLogs=(await (query("logs") as any)).data;
  const storedBefore=JSON.stringify(storedRows);
  const selection=await capabilities.selectAnalysisEvidence(ownedLogs,storedRows,"owner",{vehicleId:"vehicle",engineCode:"N54b30"},"first");
  assert.equal(selection.result?.id,"result-first");
  const provenance=await (load("lib/analysis/evidenceProvenance.ts") as any).loadEvidenceReloadWithProvenance(
    {loadLog:async()=>ownedLogs[0],loadSummary:async(id:string)=>storedRows.find((r:any)=>r.id===id)},
    {logId:"first",expectedUserId:"owner",expectedVehicleId:"vehicle"});
  assert.equal(provenance.evidenceProvenance.state,"available");
  const tree=await Page({params:Promise.resolve({id:"vehicle"}),searchParams:Promise.resolve({log:"first"})});
  const elements:any[]=[];
  function walk(value:any):void {
    if(Array.isArray(value)){value.forEach(walk);return;}
    if(!React.isValidElement(value))return;
    elements.push(value);
    Object.values(value.props).forEach(walk);
  }
  walk(tree);
  const graphs=elements.filter(e=>e.type.name==="TelemetryGraphV1");
  assert.equal(graphs.length,1);
  const graph=load("app/dashboard/vehicles/[id]/analysis/telemetryGraphPresentation.ts") as any;
  const definitions=(load("app/dashboard/vehicles/[id]/analysis/TelemetryGraphV1.tsx") as any).CHARTS;
  const charts=definitions.map((d:any)=>({id:d.id,title:d.title,series:graph.resolveGraphSeries(graphs[0].props.telemetry,d.channels)})).filter((d:any)=>d.series.length);
  const clean=(html:string)=>html.replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/&#x27;/g,"'").replace(/&quot;/g,'"').replace(/\\s+/g," ").trim();
  const surfaces=[];
  const names=["AnalysisCard","EngineeringSummaryCard","PrimaryEngineeringResults","WorkshopDiagnosticCard","IntelligentWarningsSummaryCard","SourceMeasurements","SourceWarningSections","ContextualFindings","FactualInvestigation","EngineeringCorrelationSurface"];
  for(const e of elements.filter(e=>names.includes(e.type.name))){
    const html=renderToStaticMarkup(await resolveServerTree(e));
    surfaces.push({component:e.type.name,title:e.props.title??null,text:clean(html),html});
  }
  const html=renderToStaticMarkup(await resolveServerTree(tree));
  for(const chart of charts)assert(html.includes(chart.title+" Engineering Inspection Panel"),chart.title);
  assert.equal(html.includes("Qualified stored analysis for the selected log."), ${revision!=="read-time-correction"});
  assert.equal(JSON.stringify(selectedSource),sourceBefore);
  assert.equal(JSON.stringify(storedRows),storedBefore);
  const sourceFacts=(load("lib/analysis/analysisEvidenceSections.ts") as any).analysisEvidenceSections(selectedSource);
  const investigation=(load("lib/analysis/sourceInvestigation.ts") as any).sourceInvestigation(selectedSource);
  return {measurements,charts,graphProps:{telemetry:graphs[0].props.telemetry,events:graphs[0].props.events,pullWindows:graphs[0].props.pullWindows},
    storedRows,selectedResult:selection.result,provenance:provenance.evidenceProvenance,sourceFacts,
    sourceFindings:{summary:investigation.observations.summary,events:investigation.observations.events,checks:investigation.observations.checks,pullState:investigation.pullState,windows:investigation.windows},
    surfaces,html};
}
`;
    harness=stripTypeScriptTypes(harness).replace(/from "(\.[^"\n]+)"/g,(_,relative)=>`from "${new URL(relative,pathToFileURL(file)).href}"`);
    const {compare}=await import('data:text/javascript;base64,'+Buffer.from(harness).toString('base64'));
    const value=await compare(csv,sha(csv));
    const interested=['boost','boost_target','accelerator_pedal','wgdc'];
    const fresh=Object.fromEntries(interested.map(key=>[key,value.measurements.channels.find(c=>c.key===key)??null]));
    const boostCard=value.surfaces.find(s=>s.title==='Whole-log Average Boost (psi)');
    assert(boostCard?.text.includes(revision==='read-time-correction'?(scenario==='original-bm3-collision'?'10.00':'Interpretation unavailable'):'22.00'));
    if(revision==='read-time-correction') { assert(!value.html.includes('Cylinder Correction Trend')); assert(value.html.includes('Prior stored result: result-first')); }
    const graphIds=['boost_actual','boost_target','accelerator_pedal','wgdc'];
    const flat=value.charts.flatMap(c=>c.series);
    const expected=scenario==='original-bm3-collision'?(revision!=='released-baseline'?[10,12,95,60]:[null,null,null,null]):(revision!=='released-baseline'?[null,12,95,60]:[22,null,null,null]);
    for(let i=0;i<interested.length;i++){
      assert.deepEqual(fresh[interested[i]]?.values??null,expected[i]===null?null:Array(8).fill(expected[i]));
      assert.deepEqual(flat.find(s=>s.id===graphIds[i])?.values??null,expected[i]===null?null:Array(8).fill(expected[i]));
    }
    const filename=scenario+'--'+revision+'.html';
    fs.writeFileSync(new URL('./'+filename,import.meta.url),value.html);
    const surfaces=value.surfaces.map(({html,...s})=>({...s,htmlSha256:sha(html),source:revision==='read-time-correction'?'fresh source or existing unavailable state':s.title==='Whole-log same-row boost minus target range'||['EngineeringSummaryCard','SourceMeasurements','SourceWarningSections','ContextualFindings','FactualInvestigation'].includes(s.component)?'fresh source or source-derived':'stored result or stored history'}));
    results.push({scenario,revision,sourceSha256:sha(csv),dispatcherSha256:sha(dispatch),sourceFormat:value.measurements.sourceFormat,
      freshlyParsed:fresh,sourceBlockers:value.measurements.blockers,sourceFacts:value.sourceFacts,sourceFindings:value.sourceFindings,
      displayedCharts:value.charts.map(c=>({id:c.id,title:c.title,series:c.series.map(({id,label,unit,values})=>({id,label,unit,values}))})),
      actualPageChartTelemetry:value.graphProps.telemetry,chartEventAnnotations:value.graphProps.events,chartPullWindows:value.graphProps.pullWindows,
      historicalResult:value.selectedResult,storedRowsSha256:sha(JSON.stringify(value.storedRows)),
      internalProvenance:value.provenance,renderedSurfaces:surfaces,
      renderedQualifiedStoredLabel:revision!=='read-time-correction', currentDiagnosticConclusionsAllowed:revision!=='read-time-correction', pageSha256:sha(page),renderedSourceDigest:value.html.includes(sha(csv)),
      parserVersionBoundToStoredResult:false,
      htmlEvidence:{path:filename,sha256:sha(value.html)}});
  }
}
for(const scenario of Object.keys(fixtures)){
  const pair=results.filter(r=>r.scenario===scenario);
  assert.equal(pair[0].storedRowsSha256,pair[1].storedRowsSha256);
  assert.deepEqual(pair[0].internalProvenance,pair[1].internalProvenance);
  assert.equal(pair[0].storedRowsSha256,pair[2].storedRowsSha256);
  assert.deepEqual(pair[0].internalProvenance,pair[2].internalProvenance);
  const storedSurfaces=r=>r.renderedSurfaces.filter(s=>s.source==='stored result or stored history');
  assert.deepEqual(storedSurfaces(pair[0]),storedSurfaces(pair[1]));
}
assert.equal(new Set(results.map(r=>r.storedRowsSha256)).size,1);
for(const f of prior.files)assert.equal(sha(fs.readFileSync(f.path)),f.sha256,f.path);
const output={recordedAt:new Date().toISOString(),baseline:base,sourceSetSha256:prior.sourceSetSha256,sourceFilesUnchanged:prior.files.length,
  scope:'Six isolated synthetic real-page renders; exact same admitted historical rows across both cases and revisions; no subscriber access, reprocess query or writes; in-memory page/dispatcher substitutions only',
  method:'Existing read-only auth/database/source test boundary. Actual released/candidate dispatcher and pre-guard/current page loaded in memory; current capability metadata is additive and ignored by the pre-guard page; page-selected chart props resolved by actual chart definitions and resolver; matching real inspection-panel markup asserted. Stored/source component markup and internal provenance captured independently. This is controlled server-render evidence, not a new browser smoke test.',
  fixtureLimitation:'Stored average/max boost 22 psi is the same previously used admitted synthetic legacy record. It is not claimed to have been generated from the original six-header BM3 input by the released parser. No actual affected subscriber record is established.',
  fixtures,results};
fs.writeFileSync(new URL('./comparison.json',import.meta.url),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({renders:results.length,sourceFilesUnchanged:prior.files.length,storedRowsIdenticalAcrossAllRuns:true,provenanceUnchanged:true,oldStoredSurfacesUnchanged:true,currentSurfacesUseSourceOrUnavailable:true,
  results:results.map(r=>({scenario:r.scenario,revision:r.revision,fresh:Object.fromEntries(Object.entries(r.freshlyParsed).map(([k,v])=>[k,v?.values?.[0]??null])),charts:r.displayedCharts.map(c=>c.id),storedAverageBoost:r.renderedSurfaces.find(s=>s.title==='Whole-log Average Boost (psi)')?.text,storedFindings:r.renderedSurfaces.filter(s=>s.component==='WorkshopDiagnosticCard').map(s=>s.title),sourceSummary:r.sourceFindings.summary}))}));
