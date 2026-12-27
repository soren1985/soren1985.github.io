(function(){
var KEY='dw-order-v1';
function zh(){try{return localStorage.getItem('lang')==='zh'}catch(e){return false}}
var T={en:{order:'Order List',add:'Add to Order',qty:'Qty',empty:'No items selected yet. Enter a quantity on any product and add it.',total:'Total',pcs:'pcs',warn:function(a,b){return 'Minimum order: 100 pcs mixed + USD 1,000. Still need '+a+' pcs / $'+b+'.'},ok:'Minimum order reached: 100 pcs + USD 1,000 ✓',csv:'Export CSV (opens in Excel)',wa:'Send via WhatsApp',del:'Remove',added:'Added ✓',item:'Item',price:'Unit Price',sub:'Subtotal'},
zh:{order:'采购单',add:'加入采购单',qty:'数量',empty:'还没选款。在任意商品下输数量加入采购单。',total:'合计',pcs:'件',warn:function(a,b){return '起订提示：100 件可混款 + 1,000 美元，还差 '+a+' 件 / $'+b+'。'},ok:'已达到 100 件 + 1,000 美元起订线 ✓',csv:'导出表格 CSV（Excel 可打开）',wa:'通过 WhatsApp 发给我们',del:'删',added:'已加入 ✓',item:'货号',price:'单价',sub:'小计'}};
function t(){return zh()?T.zh:T.en}
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}}
var cart=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}render()}
var css=document.createElement('style');
css.textContent='#dwOrderBtn{position:fixed;top:52px;right:14px;z-index:999;background:#a83ec9;color:#fff;border:0;border-radius:24px;padding:11px 18px;font-weight:700;box-shadow:0 4px 16px rgba(0,0,0,.25);cursor:pointer;font-size:15px}'
+'#dwDrawer{position:fixed;right:0;top:0;height:100dvh;width:min(430px,95vw);background:#fff;z-index:1000;box-shadow:-8px 0 30px rgba(0,0,0,.2);transform:translateX(105%);transition:.25s;padding:18px;overflow:auto;box-sizing:border-box;font-family:inherit}'
+'#dwDrawer.open{transform:none}#dwDrawer table{width:100%;border-collapse:collapse;font-size:14px}#dwDrawer td,#dwDrawer th{border-bottom:1px solid #eee;padding:8px 4px;text-align:left;vertical-align:top}'
+'.dwBtn{display:block;width:100%;margin-top:10px;padding:13px;border:0;border-radius:6px;background:#a83ec9;color:#fff;font-weight:700;cursor:pointer;font-size:15px}'
+'.dwBtn2{background:#202020}.dwWarn{background:#fff4e5;padding:10px;border-radius:6px;margin-top:12px;font-size:14px}.dwOk{background:#e8f7ee}'
+'.dwQty{width:64px;padding:6px;border:1px solid #ccc;border-radius:5px}.dwDel{color:#c00;background:none;border:0;cursor:pointer}'
+'.dwRow{display:flex;gap:8px;margin-top:10px}.dwRow input{width:72px;padding:9px;border:1px solid #ccc;border-radius:6px;font-size:16px;box-sizing:border-box}'
+'.dwAdd{flex:1;background:#6D3891;color:#fff;border:0;border-radius:6px;font-weight:700;cursor:pointer;padding:10px 4px}';
document.head.appendChild(css);
var btn=document.createElement('button');btn.id='dwOrderBtn';document.body.appendChild(btn);
var drawer=document.createElement('aside');drawer.id='dwDrawer';document.body.appendChild(drawer);
btn.onclick=function(){drawer.classList.toggle('open');render()};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function totals(){var pcs=0,sum=0;for(var k in cart){pcs+=cart[k].qty;sum+=cart[k].qty*cart[k].price}return{pcs:pcs,sum:sum}}
function render(){
 var L=t(),tt=totals();
 btn.textContent='🛒 '+L.order+' ('+Object.keys(cart).length+' · '+tt.pcs+' '+L.pcs+')';
 var rows='';
 for(var k in cart){var it=cart[k];
  rows+='<tr><td><b>'+esc(it.model)+'</b><br><small>'+esc(it.name)+'<br>$'+it.price.toFixed(2)+'</small></td>'
  +'<td><input class="dwQty" type="number" min="0" value="'+it.qty+'" data-k="'+esc(k)+'"></td>'
  +'<td>$'+(it.qty*it.price).toFixed(2)+'</td>'
  +'<td><button class="dwDel" data-del="'+esc(k)+'">'+L.del+'</button></td></tr>';}
 var warn=(tt.pcs<100||tt.sum<1000)?'<div class="dwWarn">'+L.warn(Math.max(0,100-tt.pcs),Math.max(0,1000-tt.sum).toFixed(2))+'</div>'
  :'<div class="dwWarn dwOk">'+L.ok+'</div>';
 drawer.innerHTML='<button id="dwClose" style="float:right;border:0;background:none;font-size:20px;cursor:pointer">✕</button>'
  +'<h2 style="margin-top:0">'+L.order+'</h2>'
  +(rows?'<table><tr><th>'+L.item+'</th><th>'+L.qty+'</th><th>'+L.sub+'</th><th></th></tr>'+rows+'</table>':'<p>'+L.empty+'</p>')
  +warn+'<h3>'+L.total+': '+tt.pcs+' '+L.pcs+' · $'+tt.sum.toFixed(2)+'</h3>'
  +'<button class="dwBtn" id="dwCsv">'+L.csv+'</button>'
  +'<button class="dwBtn dwBtn2" id="dwWa">'+L.wa+'</button>';
 document.getElementById('dwClose').onclick=function(){drawer.classList.remove('open')};
 document.getElementById('dwCsv').onclick=exportCSV;
 document.getElementById('dwWa').onclick=sendWA;
 drawer.querySelectorAll('.dwQty').forEach(function(inp){inp.onchange=function(){var v=parseInt(inp.value)||0;if(v<=0)delete cart[inp.dataset.k];else cart[inp.dataset.k].qty=v;save()}});
 drawer.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){delete cart[b.dataset.del];save()}});
}
function exportCSV(){
 var lines=['Model,Product,Unit Price USD,Qty,Subtotal USD'],tt=totals();
 for(var k in cart){var it=cart[k];lines.push([it.model,'"'+it.name.replace(/"/g,'""')+'"',it.price.toFixed(2),it.qty,(it.price*it.qty).toFixed(2)].join(','))}
 lines.push('Total,,,'+tt.pcs+','+tt.sum.toFixed(2));
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\n')],{type:'text/csv'}));a.download='desire-wholesale-order.csv';a.click();
}
function sendWA(){
 var tt=totals(),s='Hi, here is my order list from desirewholesale.com:\n';
 for(var k in cart){var it=cart[k];s+=it.model+' — '+it.name+' x '+it.qty+' @ $'+it.price.toFixed(2)+'\n'}
 s+='Total: '+tt.pcs+' pcs, $'+tt.sum.toFixed(2)+'\nPlease confirm availability and shipping.';
 window.open('https://wa.me/8615001169405?text='+encodeURIComponent(s),'_blank');
}
var page=location.pathname.split('/').pop()||'index';
document.querySelectorAll('.pcard').forEach(function(card){
 var nameEl=card.querySelector('.pname'),modelEl=card.querySelector('.pmodel'),priceEl=card.querySelector('.pprice');
 if(!nameEl||!priceEl)return;
 var price=parseFloat(priceEl.textContent.replace(/[^0-9.]/g,''));
 if(!(price>0))return;
 var name=nameEl.textContent.trim();
 var model=modelEl?modelEl.textContent.replace(/^Item No\.?:\s*/,'').split('·')[0].trim():name;
 var key=page+'|'+model+'|'+name;
 var row=document.createElement('div');row.className='dwRow';
 row.innerHTML='<input type="number" min="1" value="20" aria-label="Quantity"><button class="dwAdd"></button>';
 var addBtn=row.querySelector('.dwAdd'),inp=row.querySelector('input');
 function label(){addBtn.textContent=t().add}label();
 addBtn.onclick=function(){
  var q=Math.max(1,parseInt(inp.value)||1);
  if(cart[key])cart[key].qty+=q;else cart[key]={model:model,name:name,price:price,qty:q};
  save();addBtn.textContent=t().added;setTimeout(label,1200);drawer.classList.add('open');
 };
 var host=card.querySelector('.pinfo')||card;host.appendChild(row);
});
['btn-en','btn-zh'].forEach(function(id){var b=document.getElementById(id);if(b)b.addEventListener('click',function(){setTimeout(function(){document.querySelectorAll('.dwAdd').forEach(function(x){x.textContent=t().add});render()},50)})});
render();
})();
