// Lightweight DOM mock to exercise the real JS logic without browser dependencies.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),root=path.resolve(__dirname,'..');
class El{
 constructor(tag='div'){this.tag=tag;this.children=[];this.listeners={};this.dataset={};this.attributes={};this.value='';this.textContent='';this.scrollLeft=0;}
 append(...children){this.children.push(...children)} replaceChildren(...children){this.children=children}
 setAttribute(k,v){this.attributes[k]=v} addEventListener(k,v){this.listeners[k]=v}
 setCustomValidity(v){this.validity=v} reportValidity(){} showModal(){this.open=true} close(){this.open=false}
}
const els=new Map(),$=id=>{if(!els.has(id))els.set(id,new El());return els.get(id)};
$('sort').value='default';const storage=new Map(),copied=[];
const ctx={document:{getElementById:$,createElement:tag=>new El(tag),querySelectorAll:()=>[],querySelector:()=>new El(),documentElement:new El()},Option:class {constructor(text,value){this.text=text;this.value=value}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},fetch:async()=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(root,'data/menu.json')))}),navigator:{clipboard:{writeText:async x=>copied.push(x)}},setTimeout:f=>f(),console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'js/app.js'),'utf8'),ctx);
(async()=>{
 await vm.runInContext('load()',ctx);
 assert.equal($('dishes').children.length,65);
 vm.runInContext("active='regional';renderDishes()",ctx);assert.equal($('dishes').children.length,9);
 $('search').value='champiñones';$('search').listeners.input();assert.equal($('dishes').children.length,4);
 $('search').value='juane';$('search').listeners.input();assert.equal($('dishes').children.length,2);
 vm.runInContext("change('regional-02','',2)",ctx);assert.equal($('cart-total').textContent,'S/ 50.00');
 vm.runInContext("setLang('en')",ctx);$('search').value='chicken wings';$('search').listeners.input();assert.equal($('dishes').children.length,1);
 const card=$('dishes').children[0],select=card.children.find(x=>x.tag==='select'),add=card.children.at(-1).children.at(-1);
 add.listeners.click();assert.equal($('cart-total').textContent,'S/ 50.00');
 select.value='1';select.listeners.change();add.listeners.click();assert.equal($('cart-total').textContent,'S/ 75.00');
 await vm.runInContext('copySelection()',ctx);assert.ok(copied[0].includes('Alitas (Maracuyá)'));
 await vm.runInContext('load()',ctx);assert.equal($('badge').textContent,3);assert.equal(ctx.document.documentElement.lang,'en');
 $('clear').listeners.click();assert.equal($('cart-total').textContent,'S/ 0.00');
 $('search').value='';$('sort').value='low';$('sort').listeners.change();assert.equal($('dishes').children[0].children.at(-1).children[0].textContent,'S/ 6.00');
 $('next').listeners.click();assert.equal($('page-count').textContent,'Page 2 / 8');
 console.log('OK: data load, filters, accent search, language, variants, quantity, total, copy, persistence, clearing, sorting and source viewer (DOM mock).');
})().catch(e=>{console.error(e);process.exitCode=1});
