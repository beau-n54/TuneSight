import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {stripTypeScriptTypes} from 'node:module';
import {createHash} from 'node:crypto';
process.on('uncaughtException',error=>{console.error(error.name+': '+error.message);process.exitCode=1;});
// Reuse the existing real-page test loader in memory. Its only substituted
// boundaries are authentication and read-only source/database access. No app
// source, test file, persistent result or network source is modified.
const file=path.resolve('lib/analysis/analysisWorkspace.test.ts');
let harness=fs.readFileSync(file,'utf8').replace('import test from "node:test";', 'const test = (..._args: unknown[]) => {};')
  .replaceAll('import.meta.url',JSON.stringify(pathToFileURL(file).href));
harness=harness.replace('ts.transpileModule(fs.readFileSync(file, "utf8"),', 'ts.transpileModule(fs.readFileSync(file, "utf8") + (file.endsWith("TelemetryGraphV1.tsx") ? "\\nexport { CHARTS };" : ""),');
harness+=`
export async function inspect(text: string, engineCode: string) {
  selectedSource={state:"available",digest:"synthetic-final-verification",finding:"Controlled synthetic source",measurements:parseSourceMeasurements(text)};
  historicalN54=false;
  const original=JSON.stringify(selectedSource);
  const recovered=recover(engineCode,selectedSource);
  const facts=(load("lib/analysis/analysisEvidenceSections.ts") as any).analysisEvidenceSections(selectedSource);
  const investigation=(load("lib/analysis/sourceInvestigation.ts") as any).sourceInvestigation(selectedSource);
  const status=(load("lib/analysis/analysisChannelStatus.ts") as any).analysisChannelStatus(selectedSource,
    {identity:null,relationships:[],reason:"Controlled unavailable Calibration",withheld:[],href:null,resolutionPath:null,sourceId:null},[],recovered.summaryRow?.summary.engine_v2?.diagnosticChecks??[]);
  const graph=load("app/dashboard/vehicles/[id]/analysis/telemetryGraphPresentation.ts") as any;
  const chartOwner=load("app/dashboard/vehicles/[id]/analysis/TelemetryGraphV1.tsx") as any;
  const series=graph.resolveGraphSeries(recovered.telemetry,chartOwner.CHARTS.flatMap((c: any)=>c.channels));
  const html=await render(engineCode);
  assert.equal(JSON.stringify(selectedSource),original);
  return {measurements:selectedSource.measurements,recovered,facts,investigation,status,series,html};
}
`;
harness=stripTypeScriptTypes(harness).replace(/from "(\.[^"\n]+)"/g,(_,relative)=>`from "${new URL(relative,pathToFileURL(file)).href}"`);
const {inspect}=await import('data:text/javascript;base64,'+Buffer.from(harness).toString('base64'));
const base={Time:0,RPM:3000,'Boost (psi)':10,'Boost Target (psi)':12,'Pedal Position (%)':95,'Wastegate (%)':60,'Throttle Position (%)':40,'Rail Pressure (psi)':2200};
const cases=[
  ['boost','Boost Mean PSI',22,'boostPsi',['boost'],['avg_boost','max_boost']],
  ['boost_target','Boost Target PSI',14,'boostTargetPsi',['boostTarget'],['avg_boost_target','max_boost_target']],
  ['accelerator_pedal','Accel Ped. Pos. (%)',35,'acceleratorPedal',['accelerator_pedal'],[]],
  ['wgdc','WGDC Bank 1 (%)',85,'wgdc',['wgdc'],['max_wgdc']],
  ['rail_pressure','Rail pressure mean 1 (PSI)',3400,'railPressure',['rail','railPressure','rail_pressure'],['min_rail_pressure']],
];
const results=[];
const {translateLogRows}=await import(pathToFileURL(path.resolve('lib/logging/translator.ts')).href);
for(const [key,opposing,value,field,telemetryKeys,summaryKeys]of cases)for(const engine of ['N54b30','B58 Gen 1'])for(const partial of [false,true]){
  const rows=Array.from({length:8},(_,i)=>({...base,Time:i/2,RPM:3000+i*250,[opposing]:partial&&i!==3?null:value}));
  const csv=Object.keys(rows[0]).join(',')+'\n'+rows.map(row=>Object.values(row).join(',')).join('\n');
  const translated=translateLogRows(rows), result=await inspect(csv,engine);
  const disputed=partial?[3]:rows.map((_,i)=>i);
  for(const i of disputed){assert.equal(translated.rows[i][field],null);if(key==='boost'||key==='boost_target')assert.equal(translated.rows[i].boostErrorPsi,null);}
  const observations=result.measurements.channels.find(c=>c.key===key)?.values;
  for(const i of disputed)assert(observations===undefined||observations[i]===null);
  assert(result.measurements.parsedLog.unavailableChannels.includes(key));
  assert.deepEqual(result.measurements.parsedLog.channels[key],[]);
  for(const i of disputed)assert.equal(result.measurements.parsedLog.evidenceTelemetry[key][i],null);
  for(const alias of telemetryKeys){const values=result.recovered.telemetry[alias];for(const i of disputed)assert(values===undefined||values[i]===null,alias);}
  const graphIds={boost:'boost_actual',boost_target:'boost_target',accelerator_pedal:'accelerator_pedal',wgdc:'wgdc',rail_pressure:'rail_pressure'};
  const graphSeries=result.series.find(s=>s.id===graphIds[key]);
  if(partial)assert(graphSeries,'Expected the actual chart definition for '+key);
  for(const i of disputed)assert(graphSeries===undefined||graphSeries.values[i]===null,'graph '+key);
  for(const check of result.recovered.summaryRow?.summary.engine_v2?.diagnosticChecks??[])if(check.channels.includes(key))assert.equal(check.state,'blocked');
  const channel=result.status.channels.find(c=>c.key===key);
  assert.equal(channel.samples.count,partial?7:0);
  assert.equal(channel.samples.state,partial?'available':'unavailable');
  if(!partial){
    for(const name of summaryKeys)assert.equal(result.recovered.summaryRow[name],null);
    assert(!result.facts.ranges.some(r=>r.channel===key));
    assert(!result.investigation.observations.events.some(e=>e.channels.includes(key)));
    if(key==='boost'||key==='boost_target')assert.equal(result.facts.targetDifference,null);
    if(key==='accelerator_pedal')assert.equal(result.investigation.pullState,'blocked');
    const title={boost:'Whole-log Average Boost (psi)',boost_target:'Whole-log Average Boost Target (psi)',wgdc:'Whole-log Max WGDC (%)',rail_pressure:'Whole-log Min Rail Pressure (psi)'}[key];
    if(title){const i=result.html.indexOf(title);assert(i>=0);assert.match(result.html.slice(i,i+170),/Interpretation unavailable/);}
  }
  results.push({channel:key,engine,partial,withheldRows:disputed,finiteSamples:channel.samples.count,
    sampleAvailability:channel.samples.state,checksUsingChannel:(result.recovered.summaryRow?.summary.engine_v2?.diagnosticChecks??[]).filter(c=>c.channels.includes(key)).map(c=>({id:c.id,state:c.state})),
    graphSeries:graphSeries?{id:graphSeries.id,values:graphSeries.values}:null,htmlSha256:createHash('sha256').update(result.html).digest('hex'),rendered:true});
  fs.writeFileSync(new URL('./last-conflict-render.html',import.meta.url),result.html);
}
const output={recordedAt:new Date().toISOString(),scope:'Synthetic disputed-channel verification; real parser, source measurements, recovered engine/workspace, source facts/events, availability and real Analysis server rendering; read-only mocked I/O, no subscriber data. Fresh-source paths only; admitted stored results assessed separately in stored-boundary.json.',sourceSetSha256:JSON.parse(fs.readFileSync(new URL('./source-inputs.json',import.meta.url),'utf8')).sourceSetSha256,results};
fs.writeFileSync(new URL('./conflict-paths.json',import.meta.url),JSON.stringify(output,null,2)+'\n');
console.log(JSON.stringify({cases:results.length,freshSourcePathsPassed:true}));
