const $ = (s) => document.querySelector(s);
const productsEl = $("#products");
const unitEl = $("#unit");
const basisEl = $("#basis");
const historyKey = "otoku-checker-history-v1";
const productNames = ["商品A","商品B","商品C"];

function productCard(i){
  const u = unitEl.value;
  const amountLabel = u === "g" ? "内容量（g）" : u === "ml" ? "内容量（mL）" : "数量（個）";
  const amountPlaceholder = u === "g" ? "例：500" : u === "ml" ? "例：930" : "例：12";
  return `<article class="product-card" data-product="${i}">
    <div class="product-head"><span class="product-title">${productNames[i]}</span><span class="product-tag">比較商品 ${i+1}</span></div>
    <div class="fields">
      <div class="field full"><label>商品名</label><input data-k="name" placeholder="${productNames[i]}（任意）" maxlength="30"></div>
      <div class="field"><label>販売価格（円）</label><input data-k="price" type="number" min="0" step="1" inputmode="decimal" placeholder="例：504"></div>
      <div class="field"><label>${amountLabel}</label><input data-k="amount" type="number" min="0" step="any" inputmode="decimal" placeholder="${amountPlaceholder}"></div>
      <div class="field"><label>購入パック数</label><input data-k="packs" type="number" min="1" step="1" inputmode="numeric" value="1"></div>
      <div class="field"><label>無料でもらえる数</label><input data-k="bonus" type="number" min="0" step="1" inputmode="numeric" value="0"></div>
      <div class="field"><label>割引率（%）</label><input data-k="off" type="number" min="0" max="100" step="any" inputmode="decimal" value="0"></div>
      <div class="field"><label>クーポン値引き（円）</label><input data-k="coupon" type="number" min="0" step="1" inputmode="decimal" value="0"></div>
      <div class="field"><label>送料（円）</label><input data-k="ship" type="number" min="0" step="1" inputmode="decimal" value="0"></div>
      <div class="field"><label>ポイント還元率（%）</label><input data-k="points" type="number" min="0" max="100" step="any" inputmode="decimal" value="0"></div>
    </div>
  </article>`;
}
function renderCards(){
  const old = readProducts();
  productsEl.innerHTML = [0,1,2].map(productCard).join("");
  old.forEach((p,i)=>{
    const card = productsEl.querySelector(`[data-product="${i}"]`);
    if(!card)return;
    Object.entries(p).forEach(([k,v])=>{const input=card.querySelector(`[data-k="${k}"]`);if(input)input.value=v;});
  });
}
function readProducts(){
  return [...productsEl.querySelectorAll(".product-card")].map(card=>{
    const p={};card.querySelectorAll("[data-k]").forEach(el=>p[el.dataset.k]=el.value);return p;
  });
}
function number(p,k){const n=Number(p[k]||0);return Number.isFinite(n)?n:NaN;}
function calc(p,index){
  const price=number(p,"price"), amount=number(p,"amount"), packs=number(p,"packs"), bonus=number(p,"bonus");
  const off=number(p,"off"), coupon=number(p,"coupon"), ship=number(p,"ship"), points=number(p,"points");
  const name=(p.name||"").trim()||productNames[index];
  const entered=[price,amount,packs,bonus,off,coupon,ship,points];
  if(entered.some(n=>!Number.isFinite(n))||price<=0||amount<=0||packs<1||bonus<0||!Number.isInteger(packs)||!Number.isInteger(bonus)||off<0||off>100||coupon<0||ship<0||points<0||points>100) return {valid:false,name};
  const discounted=price*(1-off/100)-coupon;
  if(discounted<0)return {valid:false,name};
  const total=discounted*packs+ship;
  const totalQty=amount*(packs+bonus);
  const reward=Math.floor(discounted*packs*points/100);
  const effective=$("#include-points").checked?total-reward:total;
  const basis=Number(basisEl.value);
  return {valid:true,name,total,totalQty,reward,effective,unitPrice:effective*basis/totalQty,off,coupon,ship,points};
}
function yen(n){return Math.round(n).toLocaleString("ja-JP")+"円";}
function showResults(){
  const unit=unitEl.value,basis=Number(basisEl.value);
  const results=readProducts().map(calc).filter(r=>r.valid).sort((a,b)=>a.unitPrice-b.unitPrice);
  const invalidCount=readProducts().filter(p=>p.price||p.amount).length;
  if(results.length<2){
    $("#results").innerHTML='<div class="empty">比較する商品を2つ以上入力してください。</div>';return;
  }
  if(invalidCount!==results.length){
    $("#results").innerHTML='<div class="empty">入力内容を確認してください。価格・内容量・割引額などを見直してください。</div>';return;
  }
  const winner=results[0];
  const label=unit==="g"?"g":unit==="ml"?"mL":"個";
  const basisText=`${basis.toLocaleString("ja-JP")}${label}あたり`;
  const diff=results.length>1?results[1].unitPrice-winner.unitPrice:0;
  $("#results").innerHTML=`<div class="result-wrap">
    <h3 class="result-title">🏆 お得度ランキング</h3>
    <div class="winner-card"><div class="winner-label">いちばんお得！</div><div class="winner-name">${escapeHtml(winner.name)}</div><div class="winner-price">${winner.unitPrice.toFixed(2)}円 / ${basisText} ・ 支払額 ${yen(winner.total)}</div></div>
    <div class="rank-list">${results.map((r,i)=>`<div class="rank-item"><div class="rank-num">${i+1}</div><div><div class="rank-name">${escapeHtml(r.name)}</div><div class="rank-detail">支払 ${yen(r.total)} ／ 内容量 ${r.totalQty.toLocaleString("ja-JP")}${label} ／ ${$("#include-points").checked?"ポイント差引後":"ポイント考慮なし"}</div></div><div class="rank-cost">${r.unitPrice.toFixed(2)}円<small>/${basisText}</small></div></div>`).join("")}</div>
  </div>`;
  const entry={date:new Date().toISOString(),unit,basis,includePoints:$("#include-points").checked,results};
  saveHistory(entry);
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function getHistory(){try{return JSON.parse(localStorage.getItem(historyKey)||"[]");}catch{return [];}}
function saveHistory(entry){
  const list=getHistory();list.unshift(entry);localStorage.setItem(historyKey,JSON.stringify(list.slice(0,50)));
}
function renderHistory(){
  const list=getHistory();
  $("#history-list").innerHTML=list.length?list.map(h=>{
    const date=new Date(h.date).toLocaleString("ja-JP",{year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit"});
    const best=h.results?.[0];
    return `<div class="history-item"><div class="history-date">${date}</div><div class="history-summary">🏆 ${escapeHtml(best?.name||"")} が最安</div><div class="history-sub">${best?.unitPrice?.toFixed(2)||"—"}円 / ${h.basis}${h.unit}あたり ・ ${h.results.length}商品を比較</div></div>`;
  }).join(""):'<div class="empty">まだ比較履歴はありません。<br>商品を比較すると、ここに保存されます。</div>';
}
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b===btn));
  $("#compare-panel").classList.toggle("hidden",btn.dataset.tab!=="compare");
  $("#history-panel").classList.toggle("hidden",btn.dataset.tab!=="history");
  if(btn.dataset.tab==="history")renderHistory();
}));
unitEl.addEventListener("change",()=>{renderCards();$("#results").innerHTML="";});
basisEl.addEventListener("change",()=>$("#results").innerHTML="");
$("#compare-btn").addEventListener("click",showResults);
$("#clear-history").addEventListener("click",()=>{if(confirm("比較履歴をすべて削除しますか？")){localStorage.removeItem(historyKey);renderHistory();}});
renderCards();
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
