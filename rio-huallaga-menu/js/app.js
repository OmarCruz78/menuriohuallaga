'use strict';
// All menu information comes from data/menu.json. No framework or external service.
const $ = (id) => document.getElementById(id);
const translations = {
 es:{skip:'Ir a la carta',selection:'Mi selección',hero:'Cocina amazónica y peruana',menuNav:'Carta',menu:'Nuestra carta',sort:'Orden:',sortDefault:'De la carta',sortLow:'Menor precio',sortHigh:'Mayor precio',loading:'Cargando carta…',search:'Buscar platos o ingredientes...',all:'Toda la carta',results:'Resultados de búsqueda',items:'opciones',add:'Añadir +',added:'Añadido',variant:'Elige una preparación',note:'Precios en soles peruanos. Consulta al personal por disponibilidad y alergias.',total:'Total referencial',cartNote:'Muestra esta selección al personal. No se envía ningún pedido automáticamente.',copy:'Copiar selección',clear:'Vaciar selección',empty:'No encontramos platos con estos filtros.',emptyCart:'Aún no has seleccionado platos.',copied:'Selección copiada.',copyFailed:'No se pudo copiar. Puedes mostrar la selección al personal.',error:'No se pudo cargar la carta. Abre el proyecto desde un servidor local.',categories:'Categorías',more:'Aumentar cantidad',less:'Disminuir cantidad',close:'Cerrar',remove:'Quitar',choose:'Selecciona una preparación antes de añadir.'},
 en:{skip:'Skip to menu',selection:'My selection',hero:'Amazonian and Peruvian cuisine',menuNav:'Menu',menu:'Our menu',sort:'Sort:',sortDefault:'Menu order',sortLow:'Price: low to high',sortHigh:'Price: high to low',loading:'Loading menu…',search:'Search dishes or ingredients...',all:'Full menu',results:'Search results',items:'items',add:'Add +',added:'Added',variant:'Choose a preparation',note:'Prices in Peruvian soles. Ask our staff about availability and allergies.',total:'Estimated total',cartNote:'Show your selection to our staff. No order is automatically submitted.',copy:'Copy selection',clear:'Clear selection',empty:'No dishes match these filters.',emptyCart:'You have not selected any dishes yet.',copied:'Selection copied.',copyFailed:'Could not copy. You can show your selection to our staff.',error:'Could not load menu. Open the project using a local web server.',categories:'Categories',more:'Increase quantity',less:'Decrease quantity',close:'Close',remove:'Remove',choose:'Choose a preparation before adding.'}
};
// UI labels are translated, while order messages remain in Spanish for staff.
Object.assign(translations.es, {
 selection:'Mi pedido',beverages:'Bebidas', add:'Agregar +', added:'Agregado', download:'Descargar carta original · PDF', beverageNotice:'Los precios de las bebidas son referenciales y están sujetos a confirmación.',
 estimated:'Precio referencial', photoNote:'Imagen referencial', orderData:'Datos del pedido',customer:'Nombre del cliente',orderType:'Modalidad del pedido',
 restaurant:'Consumo en restaurante',room:'Servicio a la habitación',delivery:'Delivery a domicilio',
 roomNumber:'Número de habitación', address:'Dirección de entrega', reference:'Referencia',
 notes:'Observaciones', notesPlaceholder:'Indicaciones adicionales...',send:'Enviar pedido por WhatsApp',
 ready:'Tu pedido está listo. Completa el envío en WhatsApp. Si ya lo enviaste, puedes iniciar un nuevo pedido.',
 newOrder:'Iniciar nuevo pedido',continueOrder:'Continuar editando',reopen:'Abrir WhatsApp de nuevo',
 cartNote:'Completa el envío en WhatsApp; el restaurante deberá confirmar el pedido.',
 emptyCart:'Tu pedido está vacío. Explora la carta y agrega tus platos favoritos.',
 empty:'No encontramos opciones con estos filtros.',nameRequired:'Ingresa tu nombre.',
 roomRequired:'Ingresa el número de habitación.',addressRequired:'Ingresa la dirección de entrega.',
 clear:'Vaciar pedido',copy:'Copiar pedido', items:'opciones',confirmNew:'¿Iniciar un nuevo pedido? Se borrará la selección y los datos actuales.',
 });
Object.assign(translations.en, {
 selection:'My order',beverages:'Drinks',add:'Add +',added:'Added',download:'Download original menu · PDF',beverageNotice:'Drink prices are estimates and subject to confirmation.',
 estimated:'Estimated price',photoNote:'Illustrative image',orderData:'Order details',customer:'Customer name',orderType:'Order type',
 restaurant:'Dine in',room:'Room service',delivery:'Home delivery',
 roomNumber:'Room number',address:'Delivery address',reference:'Landmark / reference',
 notes:'Notes',notesPlaceholder:'Additional instructions...',send:'Send order via WhatsApp',
 ready:'Your order is ready. Complete sending it in WhatsApp. If you already sent it, you can start a new order.',
 newOrder:'Start a new order',continueOrder:'Continue editing',reopen:'Open WhatsApp again',
 cartNote:'Complete sending your order in WhatsApp; the restaurant must confirm it.',
 emptyCart:'Your order is empty. Explore the menu and add your favorite dishes.',
 empty:'No matching items.',nameRequired:'Enter your name.',roomRequired:'Enter your room number.',
 addressRequired:'Enter your delivery address.',clear:'Clear order',copy:'Copy order',items:'items',
 confirmNew:'Start a new order? Your current selection and details will be cleared.',
 });
const categoryGroups=[
 {id:'all',es:'Toda la carta',en:'Full menu',ids:null},
 {id:'regional',es:'Platos regionales',en:'Regional dishes',ids:['regional']},
 {id:'pescados',es:'Pescados y mariscos',en:'Fish & seafood',ids:['pescados']},
 {id:'carnes',es:'Carnes y cerdo',en:'Meat & pork',ids:['carnes','cerdo']},
 {id:'pollo',es:'Pollo',en:'Chicken',ids:['pollo']},
 {id:'arroces',es:'Arroces',en:'Rice dishes',ids:['arroces']},
 {id:'piqueos-pastas',es:'Piqueos y pastas',en:'Appetizers & pasta',ids:['piqueos','pastas']},
 {id:'ensaladas-entradas',es:'Ensaladas y entradas',en:'Salads & starters',ids:['ensaladas','entradas']},
 {id:'saludables',es:'Comidas saludables',en:'Healthy dishes',ids:['saludables']},
 {id:'guarniciones',es:'Guarniciones',en:'Side dishes',ids:['guarniciones']},
 {id:'bebidas',es:'Bebidas',en:'Drinks',ids:['jugos','cervezas','otras-bebidas']}
];

let data, dishes = [], active='all', lang='es', cart={};
const choices = {};
function safeRead(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function save(){try{localStorage.setItem('rh-menu-cart',JSON.stringify(cart));localStorage.setItem('rh-menu-lang',JSON.stringify(lang));}catch{}}
const t = key => translations[lang][key];
const money = value => 'S/ '+Number(value).toFixed(2);
const norm = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function element(tag,cls,content){const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el;}
function button(cls,content,action){const el=element('button',cls,content);el.type='button';el.addEventListener('click',action);return el;}
function setLang(newLang){lang=newLang==='en'?'en':'es';document.documentElement.lang=lang;document.title=lang==='es'?'Restaurant Río Huallaga · Carta digital':'Río Huallaga Restaurant · Digital menu';
 document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));
 document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===lang)));
 $('search').placeholder=t('search');$('search').setAttribute('aria-label',t('search'));$('categories').setAttribute('aria-label',t('categories'));document.querySelectorAll('[data-close]').forEach(el=>el.setAttribute('aria-label',t('close')));$('order-notes').placeholder=t('notesPlaceholder');$('open-cart').setAttribute('aria-label',t('selection'));
 if(data){renderCategories();renderDishes();renderCart();}save();}
function renderCategories(){
 const select=$('categories');select.replaceChildren();
 for(const group of categoryGroups)select.append(new Option(group[lang],group.id));
 select.value=active;
}
function renderDishes(){
 const query=norm($('search').value.trim()), order=$('sort').value;
 const group=categoryGroups.find(g=>g.id===active)||categoryGroups[0];
 let list=dishes.filter(d=>(!group.ids||group.ids.includes(d.category.id))&&(!query||norm([d.name.es,d.name.en,d.description.es,d.description.en,d.category.name.es,d.category.name.en,...d.variants.flatMap(v=>[v.es,v.en])].join(' ')).includes(query)));
 if(order==='low')list.sort((a,b)=>a.price-b.price);else if(order==='high')list.sort((a,b)=>b.price-a.price);
 $('beverage-notice').hidden=!(list.length>0&&list.every(d=>d.priceReferential));
 $('result-count').textContent=list.length+' '+t('items');
 const target=$('dishes');cardUpdates.length=0;target.replaceChildren();
 if(!list.length){target.append(element('p','empty',t('empty')));return;}
 for(const d of list){
  const article=element('article','dish'+(d.featured?' featured-dish':'')+(d.category.id==='guarniciones'||d.priceReferential?' compact-dish':''));article.dataset.id=d.id;
  if(d.image){
   const img=element('img','dish-image');img.src=d.image;img.alt=d.name[lang]+' — '+t('photoNote');img.loading='lazy';img.width=800;img.height=450;
   article.append(img,element('small','photo-note',t('photoNote')));
  }
  article.append(element('span','dish-category',d.category.name[lang]),element('h3','',d.name[lang]));
   if(d.description[lang])article.append(element('p','',d.description[lang]));
  let select;
  if(d.variants.length){
    select=element('select','variant');select.setAttribute('aria-label',t('variant')+' — '+d.name[lang]);
    select.append(new Option(t('variant'),''));
    d.variants.forEach((v,i)=>select.append(new Option(v[lang],String(i))));
    select.value=choices[d.id]??'';
    article.append(select);
  }
  const bottom=element('div','dish-bottom'), pricing=element('div','dish-pricing'), controls=element('div','dish-controls');
  pricing.append(element('span','price',money(d.price)));
  if(d.priceReferential)pricing.append(element('small','estimated-price',t('estimated')));
  const add=button('add',t('add'),()=>{
   if(select && select.value===''){select.setCustomValidity(t('choose'));select.reportValidity();return;}
   const variant=select?select.value:'';
   change(d.id,variant,1);
  });
  add.setAttribute('aria-label',t('add')+' '+d.name[lang]);
  const currentVariant=()=>select?select.value:'';
  const less=button('','−',()=>change(d.id,currentVariant(),-1));
  const more=button('','+',()=>change(d.id,currentVariant(),1));
  less.setAttribute('aria-label',t('less')+' '+d.name[lang]);more.setAttribute('aria-label',t('more')+' '+d.name[lang]);
  const quantity=element('div','quantity inline-quantity'),num=element('span','',0);num.setAttribute('aria-live','polite');
  quantity.append(less,num,more);
  controls.append(add,quantity);bottom.append(pricing,controls);article.append(bottom);target.append(article);
  const update=()=>{
   const v=currentVariant(), count=select&&v===''?0:(cart[d.id+'|'+v]||0);
   const focused=document.activeElement;
   add.hidden=count>0;quantity.hidden=!count;num.textContent=count;more.disabled=count>=99;
   if(focused===add&&count>0)more.focus();
   if((focused===less||focused===more)&&!count)add.focus();
  };
  cardUpdates.push(update);update();
  if(select)select.addEventListener('change',()=>{choices[d.id]=select.value;select.setCustomValidity('');update();});
 }
}
const cardUpdates=[];
function change(id,variant,delta){
 const key=id+'|'+variant;const qty=(cart[key]||0)+delta;if(qty>0)cart[key]=Math.min(qty,99);else delete cart[key];save();renderCart();cardUpdates.forEach(update=>update());$('order-feedback').hidden=true;$('reopen-whatsapp').removeAttribute('href');
}
function cartList(){return Object.entries(cart).flatMap(([key,qty])=>{const [id,v]=key.split('|');const dish=dishes.find(d=>d.id===id);if(!dish||!Number.isInteger(qty)||qty<=0||qty>99)return [];if(dish.variants.length&&(!/^\d+$/.test(v)||!dish.variants[Number(v)]))return [];if(!dish.variants.length&&v!=='')return [];return [{dish,v,qty}];});}
function renderCart(){
 const list=cartList(), qty=list.reduce((s,x)=>s+x.qty,0),total=list.reduce((s,x)=>s+x.qty*x.dish.price,0);
 $('badge').textContent=qty;$('open-cart').setAttribute('aria-label',t('selection')+' ('+qty+')');$('mobile-total').textContent=qty+' · '+money(total);$('mobile-cart').hidden=!qty;$('cart-total').textContent=money(total);
 $('copy').disabled=$('clear').disabled=!qty;document.querySelector('#order-form button[type=submit]').disabled=!qty;$('copy-status').textContent='';
 const target=$('cart-items');target.replaceChildren();
 if(!qty){target.append(element('p','empty',t('emptyCart')));$('order-feedback').hidden=true;return;}
 for(const {dish:d,v,qty:q} of list){
  const row=element('div','cart-row'),label=element('div'),quant=element('div','quantity');
  label.append(element('span','cart-name',d.name[lang]));
  if(v!=='')label.append(element('small','',d.variants[Number(v)][lang]));
  label.append(element('small','',money(q*d.price)+(d.priceReferential?' · '+t('estimated'):'')));
  const less=button('', '−',()=>{change(d.id,v,-1);restoreCartFocus(d.id,v,'less');}),more=button('','+',()=>{change(d.id,v,1);restoreCartFocus(d.id,v,'more');});less.setAttribute('aria-label',t('less')+' '+d.name[lang]);more.setAttribute('aria-label',t('more')+' '+d.name[lang]);more.disabled=q>=99;
  less.dataset.cartKey=d.id+'|'+v;less.dataset.direction='less';more.dataset.cartKey=d.id+'|'+v;more.dataset.direction='more';quant.append(less,element('span','',q),more);row.append(label,quant);target.append(row);
 }
}
function restoreCartFocus(id,v,direction){const match=Array.from(document.querySelectorAll('[data-cart-key]')).find(b=>b.dataset.cartKey===id+'|'+v&&b.dataset.direction===direction);(match&&!match.disabled?match:($('clear').disabled?document.querySelector('[data-close=cart-dialog]'):$('clear'))).focus();}
async function copySelection(){
 const list=cartList(), total=list.reduce((s,x)=>s+x.qty*x.dish.price,0);
 // Keep dish names in Spanish for the restaurant staff, even in the English UI.
 const message=['Hotel Río Huallaga — Mi selección',...list.map(({dish:d,v,qty})=>qty+' × '+d.name.es+(v!==''?' ('+d.variants[Number(v)].es+')':'')+' — '+money(qty*d.price)+(d.priceReferential?' (precio referencial)':'')),'Total referencial: '+money(total)].join('\n');
 try{await navigator.clipboard.writeText(message);$('copy-status').textContent=t('copied');}
 catch{$('copy-status').textContent=t('copyFailed');}
}
document.querySelectorAll('[data-lang]').forEach(el=>el.addEventListener('click',()=>setLang(el.dataset.lang)));
document.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',()=>$(el.dataset.close).close()));
$('search').addEventListener('input',()=>{if(data){renderDishes();}});
$('categories').addEventListener('change',()=>{if(data){active=$('categories').value;renderDishes();}});
$('sort').addEventListener('change',()=>{if(data)renderDishes();});
$('open-cart').addEventListener('click',()=>{$('cart-dialog').showModal();});
$('mobile-open').addEventListener('click',()=>{$('cart-dialog').showModal();});
$('clear').addEventListener('click',()=>{cart={};save();renderCart();cardUpdates.forEach(update=>update());$('order-feedback').hidden=true;$('reopen-whatsapp').removeAttribute('href');});
$('copy').addEventListener('click',copySelection);
async function load(){
 try{const response=await fetch('data/menu.json');if(!response.ok)throw new Error(response.status);data=await response.json();
 dishes=data.categories.flatMap(c=>c.dishes.map(d=>({...d,category:c})));
 cart=safeRead('rh-menu-cart',{});if(!cart||typeof cart!=='object'||Array.isArray(cart))cart={};
 cart=Object.fromEntries(cartList().map(({dish,v,qty})=>[dish.id+'|'+v,qty]));
 setLang(safeRead('rh-menu-lang','es'));
 }catch(error){console.error(error);$('dishes').replaceChildren(element('p','empty',t('error')));}
}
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

    

    const items = cartList();

    if (items.length === 0) {
        alert(t("emptyCart"));
        return;
    }

    const customerName = $("customer-name").value.trim();
    const reference = $("delivery-reference").value.trim();
    const notes = $("order-notes").value.trim();

    if (!customerName) {
        alert(t("nameRequired"));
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
                alert(t("roomRequired"));
                return;
            }

            message += "Modalidad: Servicio a la habitación\n";
            message += `Habitación: ${roomNumber.value.trim()}\n`;
            break;

        case "delivery":
            if (!deliveryAddress.value.trim()) {
                alert(t("addressRequired"));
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

        message += `${qty} x ${dishName} - ${money(subtotal)}${dish.priceReferential ? " (precio referencial)" : ""}\n`;

        total += subtotal;

    });

    message += `\n*Subtotal referencial: ${money(total)}*\n`;
    if(items.some(x=>x.dish.priceReferential)) message += "Precios de bebidas sujetos a confirmación.\n";

    if (orderType.value === "delivery") {
        message += "Costo de envío: Por confirmar\n";
    }

    if (notes) {
        message += `\nObservaciones: ${notes}\n`;
    }

    message += "\nPor favor, confirmar disponibilidad y tiempo de atención.";

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(url, "_blank", "noopener,noreferrer");
    $("reopen-whatsapp").href=url;
    $("order-feedback").hidden=false;
    $("new-order").focus();

});
$('continue-order').addEventListener('click',()=>{$('order-feedback').hidden=true;$('cart-dialog').close();});
$('new-order').addEventListener('click',()=>{
 if(!window.confirm(t('confirmNew')))return;
 cart={};save();orderForm.reset();updateOrderFields();$('order-feedback').hidden=true;
 $('reopen-whatsapp').removeAttribute('href');renderCart();cardUpdates.forEach(update=>update());$('cart-dialog').close();
});

orderForm.addEventListener('input',()=>{$('order-feedback').hidden=true;$('reopen-whatsapp').removeAttribute('href');});

const initialLoad=load();
