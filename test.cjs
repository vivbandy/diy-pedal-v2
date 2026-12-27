// Run with node test.cjs. No dependencies or audio interface required.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const html = require('node:fs').readFileSync(__dirname+'/index.html','utf8');
const js = html.split('<script>')[1].split('</script>')[0];
new vm.Script(js);
for(const sampleRate of [44100,48000,96000]){
  const context = vm.createContext({
    sampleRate, AudioWorkletProcessor:class{constructor(){this.port={}}},
    registerProcessor:(_,klass)=>context.Board=klass
  });
  vm.runInContext(js.slice(0,js.indexOf('const key='))+
    '\nthis.presets=rigs;processor()',context);
  const board=new context.Board();
  const input=Float32Array.from({length:128},(_,i)=>.12*Math.sin(i*.2));
  const out=new Float32Array(128);
  const run=()=>board.process([[input]],[[out]]);
  run();
  assert.deepEqual(out,input);
  for(const [name,rig] of context.presets){
    board.port.onmessage({data:{chain:rig.filter(s=>s.on)}});
    for(let i=0;i<800;i++){
      run();
      assert.ok(out.every(x=>Number.isFinite(x)&&Math.abs(x)<=2));
    }
    assert.ok(out.some(x=>Math.abs(x)>.001),name);
    assert.notDeepEqual(out,input);
  }
  const echo=context.stages(sampleRate).Echo;
  let first;
  for(let i=0;i<sampleRate;i++){
    if(echo(i===0?1:0,[350,0,100])&&i>0){first=i;break}
  }
  assert.equal(first,Math.round(sampleRate*.35));
  // One recurrent unit, input to candidate only, unit readout.
  const model={architecture:'LSTM',config:{hidden_size:1,input_size:1,num_layers:1},
    sample_rate:sampleRate,weights:[0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0]};
  const f=context.neural(model,sampleRate);
  assert.equal(f(1),.5*Math.tanh(.5*Math.tanh(1)));
  assert.equal(f(0),.5*Math.tanh(.25*Math.tanh(1)));
  assert.throws(()=>context.neural(model,22050));
  assert.throws(()=>context.neural({...model,weights:[]},sampleRate));
  console.log('PASS',sampleRate,'Hz');
}
