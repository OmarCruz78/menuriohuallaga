'use strict';
// All menu information comes from data/menu.json. No framework or external service.
const $ = (id) => document.getElementById(id);
const translations = {
 es:{skip:'Ir a la carta',selection:'Mi selección',hero:'Sabores del Huallaga',intro:'Descubre nuestra carta, desde los sabores regionales de la Amazonía hasta los clásicos de la cocina peruana.',explore:'Explorar la carta ↓',photo:'Imagen de la carta original',kicker:'RESTAURANTE',menu:'Nuestra carta',original:'Ver carta original ↗',sort:'Orden:',sortDefault:'De la carta',sortLow:'Menor precio',sortHigh:'Mayor precio',loading:'Cargando carta…',search:'Buscar platos o ingredientes...',all:'Toda la carta',results:'Resultados de búsqueda',items:'opciones',add:'Añadir +',added:'Añadido',variant:'Elige una preparación',note:'Precios en soles peruanos. Consulta al personal por disponibilidad y alergias.',total:'Total referencial',cartNote:'Muestra esta selección al personal. No se envía ningún pedido automáticamente.',copy:'Copiar selección',clear:'Vaciar selección',originalTitle:'Carta original',empty:'No encontramos platos con estos filtros.',emptyCart:'Aún no has seleccionado platos.',copied:'Selección copiada.',copyFailed:'No se pudo copiar. Puedes mostrar la selección al personal.',error:'No se pudo cargar la carta. Abre el proyecto desde un servidor local.',page:'Página',categories:'Categorías',more:'Aumentar cantidad',less:'Disminuir cantidad',close:'Cerrar',remove:'Quitar',choose:'Selecciona una preparación antes de añadir.'},
 en:{skip:'Skip to menu',selection:'My selection',hero:'Flavors of the Huallaga',intro:'Explore our menu, from regional Amazonian flavors to Peruvian classics.',explore:'Explore the menu ↓',photo:'Image from the original menu',kicker:'RESTAURANT',menu:'Our menu',original:'View original menu ↗',sort:'Sort:',sortDefault:'Menu order',sortLow:'Price: low to high',sortHigh:'Price: high to low',loading:'Loading menu…',search:'Search dishes or ingredients...',all:'Full menu',results:'Search results',items:'items',add:'Add +',added:'Added',variant:'Choose a preparation',note:'Prices in Peruvian soles. Ask our staff about availability and allergies.',total:'Estimated total',cartNote:'Show your selection to our staff. No order is automatically submitted.',copy:'Copy selection',clear:'Clear selection',originalTitle:'Original menu',empty:'No dishes match these filters.',emptyCart:'You have not selected any dishes yet.',copied:'Selection copied.',copyFailed:'Could not copy. You can show your selection to our staff.',error:'Could not load menu. Open the project using a local web server.',page:'Page',categories:'Categories',more:'Increase quantity',less:'Decrease quantity',close:'Close',remove:'Remove',choose:'Choose a preparation before adding.'}
};
const pages = ['regional.webp','regional-cont.webp','pescados.webp','carnes.webp','pollo.webp','arroz.webp','piqueos-pastas.webp','ensaladas-entradas.webp'];
let data, dishes = [], active='all', lang='es', page=0, cart={};
const choices = {};
function safeRead(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function save(){try{localStorage.setItem('rh-menu-cart',JSON.stringify(cart));localStorage.setItem('rh-menu-lang',JSON.stringify(lang));}catch{}}
const t = key => translations[lang][key];
const money = value => 'S/ '+Number(value).toFixed(2);
const norm = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function element(tag,cls,content){const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el;}
function button(cls,content,action){const el=element('button',cls,content);el.type='button';el.addEventListener('click',action);return el;}
function setLang(newLang){lang=newLang==='en'?'en':'es';document.documentElement.lang=lang;document.title=lang==='es'?'Sabores del Huallaga · Carta del restaurante':'Flavors of the Huallaga · Restaurant menu';
 document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));
 document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===lang)));
 $('search').placeholder=t('search');$('search').setAttribute('aria-label',t('search'));$('categories').setAttribute('aria-label',t('categories'));document.querySelectorAll('[data-close]').forEach(el=>el.setAttribute('aria-label',t('close')));document.querySelector('.hero-image').setAttribute('aria-label',lang==='es'?'Pescado a la hoja, imagen de la carta original':'Leaf-wrapped fish, image from original menu');
 if(data){renderCategories();renderDishes();renderCart();renderPage();}save();}
function renderCategories(){
 const nav=$('categories'),previous=nav.scrollLeft;nav.replaceChildren();
 [{id:'all',name:{es:'Toda la carta',en:'Full menu'}},...data.categories].forEach(cat=>{
  const b=button('category',cat.name[lang],()=>{active=cat.id;renderCategories();renderDishes();});
  b.dataset.category=cat.id;b.setAttribute('aria-pressed',String(active===cat.id));nav.append(b);
 });nav.scrollLeft=previous;
}
function renderDishes(){
 const query=norm($('search').value.trim()), order=$('sort').value;
 let list=dishes.filter(d=>(active==='all'||d.category.id===active)&&(!query||norm([d.name.es,d.name.en,d.description.es,d.description.en,d.category.name.es,d.category.name.en,...d.variants.flatMap(v=>[v.es,v.en])].join(' ')).includes(query)));
 if(order==='low')list.sort((a,b)=>a.price-b.price);if(order==='high')list.sort((a,b)=>b.price-a.price);
 $('category-title').textContent=query?t('results'):active==='all'?t('all'):data.categories.find(c=>c.id===active).name[lang];
 $('result-count').textContent=list.length+' '+t('items');
 const target=$('dishes');target.replaceChildren();
 if(!list.length){target.append(element('p','empty',t('empty')));return;}
 for(const d of list){
  const article=element('article','dish');article.dataset.id=d.id;
  article.append(element('span','dish-category',d.category.name[lang]),element('h3','',d.name[lang]));
  if(d.description[lang])article.append(element('p','',d.description[lang]));
  let select;
  if(d.variants.length){
    select=element('select','variant');select.setAttribute('aria-label',t('variant')+' — '+d.name[lang]);
    select.append(new Option(t('variant'),''));
    d.variants.forEach((v,i)=>select.append(new Option(v[lang],String(i))));
    select.value=choices[d.id]??'';select.addEventListener('change',()=>{choices[d.id]=select.value;select.setCustomValidity('');});
    article.append(select);
  }
  const bottom=element('div','dish-bottom');
  const add=button('add',t('add'),()=>{
   if(select && select.value===''){select.setCustomValidity(t('choose'));select.reportValidity();return;}
   const variant=select?select.value:'';
   change(d.id,variant,1);add.textContent=t('added')+' ✓';setTimeout(()=>{add.textContent=t('add')},900);
  });
  add.setAttribute('aria-label',t('add')+' '+d.name[lang]);
  bottom.append(element('span','price',money(d.price)),add);article.append(bottom);target.append(article);
 }
}
function change(id,variant,delta){
 const key=id+'|'+variant;const qty=(cart[key]||0)+delta;if(qty>0)cart[key]=Math.min(qty,99);else delete cart[key];save();renderCart();
}
function cartList(){return Object.entries(cart).flatMap(([key,qty])=>{const [id,v]=key.split('|');const dish=dishes.find(d=>d.id===id);if(!dish||!Number.isInteger(qty)||qty<=0||qty>99)return [];if(dish.variants.length&&(!/^\d+$/.test(v)||!dish.variants[Number(v)]))return [];if(!dish.variants.length&&v!=='')return [];return [{dish,v,qty}];});}
function renderCart(){
 const list=cartList(), qty=list.reduce((s,x)=>s+x.qty,0),total=list.reduce((s,x)=>s+x.qty*x.dish.price,0);
 $('badge').textContent=qty;$('mobile-total').textContent=qty+' · '+money(total);$('mobile-cart').hidden=!qty;$('cart-total').textContent=money(total);
 $('copy').disabled=$('clear').disabled=!qty;$('copy-status').textContent='';
 const target=$('cart-items');target.replaceChildren();
 if(!qty){target.append(element('p','empty',t('emptyCart')));return;}
 for(const {dish:d,v,qty:q} of list){
  const row=element('div','cart-row'),label=element('div'),quant=element('div','quantity');
  label.append(element('span','cart-name',d.name[lang]));
  if(v!=='')label.append(element('small','',d.variants[Number(v)][lang]));
  label.append(element('small','',money(q*d.price)));
  const less=button('', '−',()=>change(d.id,v,-1)),more=button('','+',()=>change(d.id,v,1));less.setAttribute('aria-label',t('less')+' '+d.name[lang]);more.setAttribute('aria-label',t('more')+' '+d.name[lang]);more.disabled=q>=99;
  quant.append(less,element('span','',q),more);row.append(label,quant);target.append(row);
 }
}
function renderPage(){const img=$('original-img');img.src='images/carta/'+pages[page];img.alt=t('originalTitle')+' — '+t('page')+' '+(page+1);$('page-count').textContent=t('page')+' '+(page+1)+' / '+pages.length;$('prev').disabled=page===0;$('next').disabled=page===pages.length-1;}
async function copySelection(){
 const list=cartList(), total=list.reduce((s,x)=>s+x.qty*x.dish.price,0);
 // Keep dish names in Spanish for the restaurant staff, even in the English UI.
 const message=['Hotel Río Huallaga — Mi selección',...list.map(({dish:d,v,qty})=>qty+' × '+d.name.es+(v!==''?' ('+d.variants[Number(v)].es+')':'')+' — '+money(qty*d.price)),'Total referencial: '+money(total)].join('\n');
 try{await navigator.clipboard.writeText(message);$('copy-status').textContent=t('copied');}
 catch{$('copy-status').textContent=t('copyFailed');}
}
document.querySelectorAll('[data-lang]').forEach(el=>el.addEventListener('click',()=>setLang(el.dataset.lang)));
document.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',()=>$(el.dataset.close).close()));
$('search').addEventListener('input',()=>{if(data){if(active!=='all'){active='all';renderCategories();}renderDishes();}});
$('sort').addEventListener('change',()=>{if(data)renderDishes();});
$('open-cart').addEventListener('click',()=>{$('cart-dialog').showModal();});
$('mobile-open').addEventListener('click',()=>{$('cart-dialog').showModal();});
$('open-original').addEventListener('click',()=>{renderPage();$('original-dialog').showModal();});
$('prev').addEventListener('click',()=>{if(page>0){page--;renderPage();}});
$('next').addEventListener('click',()=>{if(page<pages.length-1){page++;renderPage();}});
$('clear').addEventListener('click',()=>{cart={};save();renderCart();});
$('copy').addEventListener('click',copySelection);
async function load(){
 try{const response=await fetch('data/menu.json');if(!response.ok)throw new Error(response.status);data=await response.json();
 dishes=data.categories.flatMap(c=>c.dishes.map(d=>({...d,category:c})));
 cart=safeRead('rh-menu-cart',{});if(!cart||typeof cart!=='object'||Array.isArray(cart))cart={};
 cart=Object.fromEntries(cartList().map(({dish,v,qty})=>[dish.id+'|'+v,qty]));
 setLang(safeRead('rh-menu-lang','es'));
 }catch(error){console.error(error);$('dishes').replaceChildren(element('p','empty',t('error')));}
}
load();
const whatsappNumber = "51965801755";

const orderForm = document.getElementById("order-form");
const orderType = document.getElementById("order-type");

const roomFields = document.getElementById("room-fields");
const deliveryFields = document.getElementById("delivery-fields");

const roomNumber = document.getElementById("room-number");
const deliveryAddress = document.getElementById("delivery-address");

function updateOrderFields() {

    roomFields.hidden = orderType.value !== "room";
    deliveryFields.hidden = orderType.value !== "delivery";

    roomNumber.required = orderType.value === "room";
    deliveryAddress.required = orderType.value === "delivery";

}

orderType.addEventListener("change", updateOrderFields);

updateOrderFields();

orderForm.addEventListener("submit", function (event) {

    event.preventDefault();

    console.log("Formulario enviado");

    const items = cartList();

    if (items.length === 0) {
        alert("Agrega platos a tu pedido.");
        return;
    }

    const customerName = $("customer-name").value.trim();
    const reference = $("delivery-reference").value.trim();
    const notes = $("order-notes").value.trim();

    if (!customerName) {
        alert("Ingresa tu nombre.");
        return;
    }

    let message = "*NUEVO PEDIDO - HOTEL RÍO HUALLAGA*\n\n";

    message += `Cliente: ${customerName}\n`;

    switch (orderType.value) {

        case "restaurant":
            message += "Modalidad: Consumo en restaurante\n";
            break;

        case "room":
            if (!roomNumber.value.trim()) {
                alert("Ingresa el número de habitación.");
                return;
            }

            message += "Modalidad: Servicio a la habitación\n";
            message += `Habitación: ${roomNumber.value.trim()}\n`;
            break;

        case "delivery":
            if (!deliveryAddress.value.trim()) {
                alert("Ingresa la dirección de entrega.");
                return;
            }

            message += "Modalidad: Delivery\n";
            message += `Dirección: ${deliveryAddress.value.trim()}\n`;

            if (reference) {
                message += `Referencia: ${reference}\n`;
            }

            break;
    }

    message += "\n*DETALLE DEL PEDIDO*\n\n";

    let total = 0;

    items.forEach(({ dish, v, qty }) => {

        const subtotal = dish.price * qty;

        let dishName = dish.name.es;

        if (v !== "") {
            dishName += ` (${dish.variants[Number(v)].es})`;
        }

        message += `${qty} x ${dishName} - ${money(subtotal)}\n`;

        total += subtotal;

    });

    message += `\n*Subtotal: ${money(total)}*\n`;

    if (orderType.value === "delivery") {
        message += "Costo de envío: Por confirmar\n";
    }

    if (notes) {
        message += `\nObservaciones: ${notes}\n`;
    }

    message += "\nPor favor, confirmar disponibilidad y tiempo de atención.";

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank", "noopener,noreferrer");

});