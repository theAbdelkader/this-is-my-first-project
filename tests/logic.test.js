// Dependency-free tests of catalog, local storage, billing and forms.
// This is a mocked DOM unit-test environment, not a browser rendering test.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
const source = fs.readFileSync(path.join(root,'js/app.js'),'utf8');
const records = new Map();
class Element {
  constructor(dataset={}) {
    this.dataset=dataset; this.hidden=false; this.open=false; this._html=''; this.textContent=''; this.value='';
    this.attributes={}; this.handlers={}; this.children=[]; this.offsetTop=0; this.isConnected=true;
    const classes=new Set();
    this.classList={toggle:(name,on)=>on?classes.add(name):classes.delete(name),contains:n=>classes.has(n),add:n=>classes.add(n),remove:n=>classes.delete(n)};
  }
  addEventListener(name,fn){this.handlers[name]=fn}
  setAttribute(key,value){this.attributes[key]=value}
  getAttribute(key){return this.attributes[key]}
  removeAttribute(key){delete this.attributes[key]}
  querySelector(){return new Element()}
  focus(){}
  reset(){for(const id of ['request-name','request-email','request-brief','newsletter-email']) elements.get(id).value=''}
  replaceChildren(){this.children=[]}
  append(el){this.children.push(el)}
  showModal(){this.open=true}
  close(){this.open=false;this.handlers.close?.()}
  set innerHTML(v){this._html=v}
  get innerHTML(){return this._html}
}
const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],new Element()]));
const filters = ['all','image','video','nebula','planet'].map(filter=>new Element({filter}));
const billing = ['monthly','yearly'].map(billing=>new Element({billing}));
const prices = ['0','7','15','29'].map(price=>new Element({price}));
const notes = ['0','7','15','29'].map(bill=>new Element({bill}));
const dialogs = ['media-dialog','request-dialog','credits-dialog'].map(id=>elements.get(id));
const navLinks = ['home','collection','services','about','pricing','contact'].map(id=>{
  const el=new Element();el.setAttribute('href','#'+id);return el;
});
const document={
  activeElement:new Element(),body:new Element(),addEventListener(){},
  getElementById:id=>elements.get(id),
  querySelector:s=>{const val=elements.get(s.slice(1));assert.ok(val,'Missing '+s);return val},
  querySelectorAll:s=>({'.filter':filters,'[data-billing]':billing,'.price-value':prices,'.bill-note':notes,'dialog':dialogs,'.nav-link':navLinks}[s]||[]),
  createElement:()=>new Element()
};
const context=vm.createContext({
  document,window:{scrollY:0,innerHeight:900,addEventListener(){}},localStorage:{
    getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v),removeItem:k=>records.delete(k)
  },matchMedia:()=>({matches:false,addEventListener(){}}),setTimeout:()=>0,clearTimeout(){},requestAnimationFrame(){},console
});
vm.runInContext(source,context);
const run=expression=>vm.runInContext(expression,context);
assert.equal(run('media.length'),8);
assert.equal(elements.get('result-count').textContent,'6 of 8 visuals');
run("setFilter('video')");assert.equal(run('filteredMedia().length'),1);
run("setFilter('planet')");assert.equal(run('filteredMedia().length'),2);
run("resetFilters(); query='crimson'; renderGallery()");assert.equal(run('filteredMedia()[0].id'),'crimson-veil');
run("resetFilters(); toggleFavorite('crimson-veil'); savedOnly=true; renderGallery()");
assert.equal(run('filteredMedia().length'),1);
assert.equal(records.get('nebula.favorites'),'["crimson-veil"]');
run("toggleFavorite('crimson-veil')");assert.equal(run('filteredMedia().length'),0);
assert.equal(elements.get('empty-state').hidden,false);
run("resetFilters(); expanded=true; renderGallery()");assert.equal(elements.get('result-count').textContent,'8 of 8 visuals');
run("openMedia('cosmic-motion')");assert.equal(elements.get('preview-title').textContent,'Cosmic Motion');
assert.equal(elements.get('preview-media').children.length,1); assert.equal(elements.get('preview-media').children[0].src,'assets/video/cosmic-motion.mp4');
run('nextMedia()');assert.equal(elements.get('preview-title').textContent,'Blue Horizon');
run("closeDialog(mediaDialog); setBilling('yearly')");assert.equal(prices[1].textContent,'$5.60');assert.equal(notes[1].textContent,'$67.20 billed yearly');
assert.equal(prices[3].textContent,'$23.20');
run("openRequest({type:'plan',label:'Pro',price:15})");assert.equal(elements.get('brief-field').hidden,true);
elements.get('request-name').value='Test User';elements.get('request-email').value='test@example.com';
elements.get('request-form').handlers.submit({preventDefault(){}});
assert.equal(JSON.parse(records.get('nebula.latest-request')).monthlyPrice,12);
assert.match(elements.get('request-status').textContent,/Saved on this device/);
run("closeDialog(requestDialog); openRequest({type:'plan',label:'Pro',price:15})");assert.equal(elements.get('request-name').value,'Test User');
elements.get('newsletter-email').value='test@example.com';elements.get('newsletter-form').handlers.submit({preventDefault(){},target:elements.get('newsletter-form')});
assert.equal(JSON.parse(records.get('nebula.newsletter-interest')).email,'test@example.com');
elements.get('clear-local-data').handlers.click();
assert.equal(records.size,0);
console.log('PASS: catalog, filters, search, favorites, previews, navigation between media, yearly billing, plan draft, newsletter records and clearing storage.');
