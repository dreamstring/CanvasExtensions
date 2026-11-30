const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('modules/gif/sidebar.js','utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function setup(anchorPresent=true){
 class Element{
  children=[];style={};dataset={};attributes={};textContent='';parentElement=null;
  constructor(tag){this.tag=tag;}
  append(...nodes){for(const n of nodes){n.remove();this.children.push(n);n.parentElement=this;}}
  remove(){if(this.parentElement){const p=this.parentElement;p.children=p.children.filter(n=>n!==this);this.parentElement=null;}}
  after(n){n.remove();const p=this.parentElement;p.children.splice(p.children.indexOf(this)+1,0,n);n.parentElement=p;}
  contains(n){return this===n||this.children.some(c=>c.contains(n));}
  setAttribute(k,v){this.attributes[k]=v;}getAttribute(k){return this.attributes[k];}
  attachShadow(){return this.shadowRoot=new Element('#shadow-root');}
  addEventListener(){}matches(){return false;}
  get isConnected(){return body.contains(this);}get previousElementSibling(){if(!this.parentElement)return null;const a=this.parentElement.children;return a[a.indexOf(this)-1]||null;}
  querySelectorAll(selector){const result=[];const visit=n=>{for(const c of n.children){if(selector.split(',').map(t=>t.trim()).includes(c.tag))result.push(c);visit(c);}};visit(this);return result;}
 }
 const body=new Element('body'),side=new Element('aside'),stack=new Element('div'),effects=new Element('section'),effectsLabel=new Element('span'),section=new Element('section'),header=new Element('div'),exportButton=new Element('button');
 effectsLabel.textContent='Effects';exportButton.textContent=anchorPresent?'Export':'Unknown';body.append(side);side.append(stack);stack.append(effects,section);effects.append(effectsLabel);section.append(header);header.append(exportButton);
 let stops=0,scans=0,disposes=0,disconnects=0;const handlers=new Map(),timers=new Map();
 const engine={hasImageSelection:()=>true,gifCount:1,status:{loading:false,running:false,gifs:0,visible:0,skipped:0,errors:[]},async inspectSelection(){return{gifCount:this.gifCount};},selectedPlayingCount(){return this.status.running?1:0;},isLive:()=>true,async scan(){scans++;this.status.running=true;},stopSelected(){stops++;this.status.running=false;},reset(){stops++;this.status.running=false;},dispose(){disposes++;}};
 const context={setTimeout:fn=>{queueMicrotask(fn);return 1;},clearTimeout(){},document:{body,createElement:tag=>new Element(tag),querySelector:()=>side},MutationObserver:class{observe(){}disconnect(){disconnects++;}},queueMicrotask,setInterval:fn=>{timers.set(1,fn);return 1;},clearInterval:id=>timers.delete(id),figma:{currentPage:{id:'page',selection:[{id:'a'}]},on:(event,fn)=>handlers.set(event,fn),off:event=>handlers.delete(event)},FigmaCanvasGif:engine};context.window=context;vm.createContext(context);vm.runInContext(fs.readFileSync("runtime/services.js","utf8"),context);vm.runInContext(fs.readFileSync("runtime/editor-services.js","utf8"),context);vm.runInContext(source,context);
 return{context,engine,handlers,timers,section,header,stack,Element,getCounts:()=>({stops,scans,disposes,disconnects})};
}
(async()=>{
 const a=setup();let inspections=0;
 a.engine.inspectSelection=()=>{inspections++;throw Error('automatic image read');};
 await flush();
 for(let i=0;i<20;i++){a.context.figma.currentPage.selection=[{id:String(i)}];a.handlers.get('selectionchange')();a.timers.get(1)();await flush();}
 assert.equal(inspections,0);assert.equal(a.getCounts().scans,0);
 const panel=a.stack.children[2];assert.equal(panel.previousElementSibling,a.section);
 await panel.shadowRoot.children[1].children[0].children[0].onclick();
 assert.equal(a.getCounts().scans,1);assert.equal(inspections,0);
 a.context.figma.currentPage.selection=[];a.timers.get(1)();await flush();
 assert.equal(a.context.FigmaAssistant.status().sidebarMounted,false);
 assert.equal(a.engine.status.running,true);
 await a.context.FigmaAssistant.command('gif','stop');assert.equal(a.getCounts().stops,1);
 a.context.FigmaAssistant.dispose();assert.equal(a.handlers.size,0);assert.equal(a.timers.size,0);
 console.log('PASS GIF sidebar: selection never reads images, Preview starts scan, Stop and cleanup');
})();
