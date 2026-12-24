// DOM mock exercises actual app.js without browser dependencies or sending messages.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path'),root=path.resolve(__dirname,'..');
class El{
 constructor(tag='div'){this.tag=tag;this.children=[];this.listeners={};this.dataset={};this.attributes={};this.value='';this.textContent='';this.scrollLeft=0;}
 append(...children){this.children.push(...children)} replaceChildren(...children){this.children=children}
 setAttribute(k,v){this.attributes[k]=v} removeAttribute(k){delete this.attributes[k];delete this[k]}
 addEventListener(k,v){this.listeners[k]=v}
 setCustomValidity(v){this.validity=v} reportValidity(){} showModal(){this.open=true} close(){this.open=false} focus(){}
 reset(){for(const id of ['customer-name','room-number','delivery-address','delivery-reference','order-notes'])$(id).value='';$('order-type').value='restaurant';}
}
const els=new Map(),$=id=>{if(!els.has(id))els.set(id,new El());return els.get(id)};
$('sort').value='default';$('order-type').value='restaurant';
const storage=new Map(),copied=[],opened=[],alerts=[];
const ctx={document:{getElementById:$,createElement:tag=>new El(tag),querySelectorAll:()=>[],querySelector:()=>new El(),documentElement:new El()},Option:class {constructor(text,value){this.text=text;this.value=value}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},fetch:async()=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(path.join(root,'data/menu.json')))}),navigator:{clipboard:{writeText:async x=>copied.push(x)}},window:{open:(url)=>opened.push(url),confirm:()=>true},alert:m=>alerts.push(m),console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'js/app.js'),'utf8'),ctx);
const run=code=>vm.runInContext(code,ctx);
const cards=()=>$('dishes').children, card=id=>cards().find(e=>e.dataset.id===id), controls=e=>e.children.at(-1).children.at(-1);
const submit=()=>$('order-form').listeners.submit({preventDefault(){}});
(async()=>{
 await run('initialLoad');
 assert.equal(cards().length,82);
 assert.equal(cards().filter(e=>e.className.includes('featured-dish')).length,6);
 assert.equal($('categories').value,'all');
 assert.deepEqual($('categories').children.map(o=>o.value),['all','regional','pescados','carnes','pollo','arroces','piqueos-pastas','ensaladas-entradas','saludables','guarniciones','bebidas']);
 assert.equal(cards()[0].dataset.id,'regional-01');assert.equal(cards().at(-1).dataset.id,'bebidas-electrolyte');
 $('categories').value='regional';$('categories').listeners.change();assert.equal(cards().length,9);
 $('categories').value='carnes';$('categories').listeners.change();assert.equal(cards().length,6);
 $('categories').value='all';$('categories').listeners.change();
 $('search').value='champiñones';$('search').listeners.input();assert.equal(cards().length,4);
 $('search').value='juane';$('search').listeners.input();assert.equal(cards().length,2);
 controls(card('regional-02')).children[0].listeners.click();
 controls(card('regional-02')).children[1].children[2].listeners.click();
 assert.equal($('cart-total').textContent,'S/ 50.00');
 run("setLang('en')");$('search').value='chicken wings';$('search').listeners.input();assert.equal(cards().length,1);
 const wings=cards()[0],select=wings.children.find(x=>x.tag==='select'),add=controls(wings).children[0];
 add.listeners.click();assert.equal($('cart-total').textContent,'S/ 50.00');
 select.value='1';select.listeners.change();add.listeners.click();assert.equal($('cart-total').textContent,'S/ 75.00');
 await run('copySelection()');assert.ok(copied[0].includes('Alitas (Maracuyá)'));
 await run('load()');assert.equal($('badge').textContent,3);assert.equal(ctx.document.documentElement.lang,'en');
 $('search').value='';$('categories').value='bebidas';$('categories').listeners.change();assert.equal(cards().length,17);
 assert.equal($('beverage-notice').hidden,false);
 $('search').value='cocona';$('search').listeners.input();assert.equal(cards().length,2);$('search').value='';$('search').listeners.input();
 controls(card('jugos-1-jarra')).children[0].listeners.click();
 assert.equal($('cart-total').textContent,'S/ 93.00');
 $('customer-name').value='Cliente prueba';
 $('order-type').value='room';$('order-type').listeners.change();assert.equal($('room-number').required,true);assert.equal($('delivery-address').required,false);
 submit();assert.equal(opened.length,0);$('room-number').value='202';submit();
 let msg=decodeURIComponent(opened.at(-1));assert.ok(msg.includes('51965801755')&&msg.includes('Habitación: 202')&&msg.includes('S/ 93.00')&&msg.includes('precio referencial'));
 assert.equal($('badge').textContent,4);assert.equal($('order-feedback').hidden,false);
 $('order-type').value='delivery';$('order-type').listeners.change();assert.equal($('room-fields').hidden,true);assert.equal($('delivery-address').required,true);
 $('delivery-address').value='Dirección prueba';submit();msg=decodeURIComponent(opened.at(-1));
 assert.ok(msg.includes('Dirección prueba')&&msg.includes('Costo de envío: Por confirmar')&&!msg.includes('Habitación:'));
 $('order-type').value='restaurant';$('order-type').listeners.change();submit();msg=decodeURIComponent(opened.at(-1));assert.ok(!msg.includes('Habitación:')&&!msg.includes('Dirección:'));
 $('continue-order').listeners.click();assert.equal($('badge').textContent,4);
 $('new-order').listeners.click();assert.equal($('cart-total').textContent,'S/ 0.00');assert.equal($('customer-name').value,'');assert.equal($('order-type').value,'restaurant');
 run("active='all';renderDishes()");$('sort').value='low';$('sort').listeners.change();
 assert.equal(cards()[0].children.at(-1).children[0].children[0].textContent,'S/ 5.00');

 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 for(const [,key] of html.matchAll(/data-i18n="([^"]+)"/g))for(const l of ['es','en'])assert.ok(run('translations['+JSON.stringify(l)+']['+JSON.stringify(key)+']'),key);
 assert.ok(html.includes('href="documents/carta-original.pdf" download='));assert.ok(!html.includes('original-dialog'));assert.ok(html.includes('images/logo-restaurant.webp'));
 console.log('OK: 82 options, categories, accent search, language, variants, inline quantities, totals, copying, persistence, room/delivery/restaurant, WhatsApp URL, reset, sorting and PDF link (DOM mock).');
})().catch(e=>{console.error(e);process.exitCode=1});
