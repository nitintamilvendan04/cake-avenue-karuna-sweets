import{l as N,d as q,s as I,c as C,a as T}from"./storeData-CWIDweAE.js";let e=null,x=0;const w=document.getElementById("save-status"),y=document.getElementById("admin-toast");function m(a){y&&(y.textContent=a,y.hidden=!1,clearTimeout(x),x=window.setTimeout(()=>{y.hidden=!0},2600))}function d(a,r){w&&(w.textContent=r||(a?"Unsaved / Local draft active":"Matches published data"),w.classList.toggle("is-draft",!!a))}function B(){const a=document.querySelectorAll(".tab-btn"),r=document.querySelectorAll("[data-panel]");a.forEach(t=>{t.addEventListener("click",()=>{const l=t.dataset.tab;a.forEach(n=>n.classList.toggle("is-active",n===t)),r.forEach(n=>{n.hidden=n.dataset.panel!==l})})})}function s(a){var r;return((r=document.getElementById(a))==null?void 0:r.value)??""}function o(a,r){const t=document.getElementById(a);t&&(t.value=r??"")}function E(){o("f-brand-name",e.brand.name),o("f-brand-sub",e.brand.secondaryName),o("f-top-strip",e.brand.topStrip),o("f-hero-eyebrow",e.brand.heroEyebrow),o("f-hero-heading",e.brand.heroHeading),o("f-hero-lead",e.brand.heroLead),o("f-addr1",e.contact.addressLine1),o("f-addr2",e.contact.addressLine2),o("f-addr3",e.contact.addressLine3),o("f-phone",e.contact.phone),o("f-hours",e.contact.hours),o("f-hours-note",e.contact.hoursNote),o("f-maps-url",e.contact.mapsUrl),o("f-map-embed",e.contact.mapsEmbedUrl),o("f-rev-rating",e.googleReviews.rating),o("f-rev-count",e.googleReviews.totalCount)}function S(){e.brand.name=s("f-brand-name").trim()||"Cake Avenue Karuna Sweets",e.brand.secondaryName=s("f-brand-sub").trim(),e.brand.topStrip=s("f-top-strip").trim(),e.brand.heroEyebrow=s("f-hero-eyebrow").trim(),e.brand.heroHeading=s("f-hero-heading").trim(),e.brand.heroLead=s("f-hero-lead").trim(),e.contact.addressLine1=s("f-addr1").trim(),e.contact.addressLine2=s("f-addr2").trim(),e.contact.addressLine3=s("f-addr3").trim(),e.contact.phone=s("f-phone").trim(),e.contact.phoneHref=e.contact.phone?`+91${e.contact.phone.replace(/\D/g,"").slice(-10)}`:"",e.contact.hours=s("f-hours").trim(),e.contact.hoursNote=s("f-hours-note").trim(),e.contact.mapsUrl=s("f-maps-url").trim(),e.contact.reviewsUrl=e.contact.mapsUrl,e.contact.mapsEmbedUrl=s("f-map-embed").trim();const a=parseFloat(s("f-rev-rating")),r=parseInt(s("f-rev-count"),10);e.googleReviews.rating=Number.isFinite(a)?Math.min(5,Math.max(0,a)):5,e.googleReviews.totalCount=Number.isFinite(r)?Math.max(0,r):e.googleReviews.items.length}function L(){const a=document.getElementById("goodwords-list");a&&(a.innerHTML="",e.goodWords.forEach((r,t)=>{const l=document.createElement("div");l.className="edit-card",l.innerHTML=`
      <div class="edit-card-title" style="margin-bottom: 10px;">
        <strong>Card ${t+1}</strong>
      </div>
      <div class="form-grid">
        <div class="field full">
          <label>Title</label>
          <input type="text" data-gw-title="${t}" value="${g(r.title)}" />
        </div>
        <div class="field full">
          <label>Message</label>
          <textarea data-gw-text="${t}">${p(r.text)}</textarea>
        </div>
      </div>
    `,l.querySelector(`[data-gw-title="${t}"]`).addEventListener("input",n=>{e.goodWords[t].title=n.target.value,d(!0,"Unsaved changes")}),l.querySelector(`[data-gw-text="${t}"]`).addEventListener("input",n=>{e.goodWords[t].text=n.target.value,d(!0,"Unsaved changes")}),a.appendChild(l)}))}function f(){const a=document.getElementById("products-list");if(!a)return;a.innerHTML="";const r=e.categories.filter(t=>t.id!=="all");e.products.forEach((t,l)=>{const n=document.createElement("div");n.className="edit-card";const v=(t.options||[]).map(i=>i.label).join(", "),b=t.imageUrl?`<img class="thumb-preview" src="${g(t.imageUrl)}" alt="" />`:'<span class="thumb-preview" style="display:inline-block;"></span>';n.innerHTML=`
      <div class="edit-card-head">
        <div class="edit-card-title">
          ${b}
          <strong>${p(t.name)}</strong>
        </div>
        <button type="button" class="btn btn-danger" data-del-prod="${l}">Delete</button>
      </div>
      <div class="form-grid">
        <div class="field">
          <label>Item Name</label>
          <input type="text" data-p="name" value="${g(t.name)}" />
        </div>
        <div class="field">
          <label>Category</label>
          <select data-p="category">
            ${r.map(i=>`<option value="${g(i.id)}" ${i.id===t.category?"selected":""}>${p(i.label)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label>Counter / Shelf Tag</label>
          <input type="text" data-p="tag" value="${g(t.tag||"")}" />
        </div>
        <div class="field">
          <label>Available Sizes (comma-separated)</label>
          <input type="text" data-p="sizes" value="${g(v)}" placeholder="250g, 500g, 1kg" />
        </div>
        <div class="field full">
          <label>Photo Path / URL (optional)</label>
          <input type="text" data-p="imageUrl" value="${g(t.imageUrl||"")}" placeholder="./assets/products/yellow-peda.jpg" />
          <small>Drop real photos in <code>public/assets/products/</code> and enter <code>./assets/products/filename.jpg</code>.</small>
        </div>
        <div class="field full">
          <label>Description</label>
          <textarea data-p="description">${p(t.description||"")}</textarea>
        </div>
      </div>
    `,n.querySelector("[data-del-prod]").addEventListener("click",()=>{e.products.splice(l,1),f(),d(!0,"Item removed — click Save Preview")}),n.querySelector('[data-p="name"]').addEventListener("input",i=>{t.name=i.target.value,n.querySelector(".edit-card-title strong").textContent=i.target.value||"Untitled",d(!0,"Unsaved changes")}),n.querySelector('[data-p="category"]').addEventListener("change",i=>{t.category=i.target.value,d(!0,"Unsaved changes")}),n.querySelector('[data-p="tag"]').addEventListener("input",i=>{t.tag=i.target.value,d(!0,"Unsaved changes")}),n.querySelector('[data-p="sizes"]').addEventListener("input",i=>{const c=i.target.value.split(",").map(u=>u.trim()).filter(Boolean);t.options=c.length?c.map(u=>({id:u.toLowerCase().replace(/\s+/g,"-"),label:u,price:null})):[{id:"pack",label:"1 Pack",price:null}],d(!0,"Unsaved changes")}),n.querySelector('[data-p="imageUrl"]').addEventListener("input",i=>{t.imageUrl=i.target.value.trim()||null;const c=n.querySelector(".thumb-preview");c&&c.tagName==="IMG"&&t.imageUrl&&(c.src=t.imageUrl),d(!0,"Unsaved changes")}),n.querySelector('[data-p="description"]').addEventListener("input",i=>{t.description=i.target.value,t.placeholder=!1,d(!0,"Unsaved changes")}),a.appendChild(n)})}function h(){const a=document.getElementById("reviews-list");a&&(a.innerHTML="",e.googleReviews.items.forEach((r,t)=>{const l=document.createElement("div");l.className="edit-card",l.innerHTML=`
      <div class="edit-card-head">
        <strong>${p(r.author||"Reviewer")}</strong>
        <button type="button" class="btn btn-danger" data-del-rev="${t}">Delete</button>
      </div>
      <div class="form-grid">
        <div class="field">
          <label>Reviewer Name</label>
          <input type="text" data-r="author" value="${g(r.author||"")}" />
        </div>
        <div class="field">
          <label>Stars (1–5)</label>
          <input type="number" min="1" max="5" step="1" data-r="rating" value="${g(String(r.rating??5))}" />
        </div>
        <div class="field full">
          <label>Reviewer Info / Badge</label>
          <input type="text" data-r="meta" value="${g(r.meta||"Google Maps")}" />
        </div>
        <div class="field full">
          <label>Review Text</label>
          <textarea data-r="text">${p(r.text||"")}</textarea>
        </div>
      </div>
    `,l.querySelector("[data-del-rev]").addEventListener("click",()=>{e.googleReviews.items.splice(t,1),h(),d(!0,"Review removed — click Save Preview")}),l.querySelector('[data-r="author"]').addEventListener("input",n=>{r.author=n.target.value,l.querySelector(".edit-card-head strong").textContent=n.target.value||"Reviewer",d(!0,"Unsaved changes")}),l.querySelector('[data-r="rating"]').addEventListener("input",n=>{const v=parseInt(n.target.value,10);r.rating=Number.isFinite(v)?Math.min(5,Math.max(1,v)):5,d(!0,"Unsaved changes")}),l.querySelector('[data-r="meta"]').addEventListener("input",n=>{r.meta=n.target.value,d(!0,"Unsaved changes")}),l.querySelector('[data-r="text"]').addEventListener("input",n=>{r.text=n.target.value,r.ratingOnly=!1,d(!0,"Unsaved changes")}),a.appendChild(l)}))}function p(a){return String(a).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function g(a){return p(a).replace(/"/g,"&quot;")}function $(){S(),I(e),d(!0,"Preview saved in this browser"),m('Saved! Open "View Website" to preview your changes.')}async function M(){var r,t,l,n,v,b,i;B();const a=await N();e=a.data,d(a.hasLocalOverrides,a.hasLocalOverrides?"Local draft active":"Matches published data"),E(),L(),f(),h(),document.querySelectorAll("input, textarea, select").forEach(c=>{var u;(u=c.id)!=null&&u.startsWith("f-")&&c.addEventListener("input",()=>d(!0,"Unsaved changes"))}),(r=document.getElementById("btn-save-top"))==null||r.addEventListener("click",$),document.querySelectorAll("[data-save]").forEach(c=>c.addEventListener("click",$)),(t=document.getElementById("btn-add-product"))==null||t.addEventListener("click",()=>{e.products.push({id:`item-${Date.now()}`,name:"New Item",category:"sweets",zone:"counter-main",color:"#e6a519",accentColor:"#f8cb53",modelType:"peda",glbUrl:null,imageUrl:null,description:"Update description for this item.",options:[{id:"250g",label:"250g",price:null},{id:"500g",label:"500g",price:null},{id:"1kg",label:"1kg",price:null}],featured:!1,placeholder:!1,tag:"Glass Counter"}),f(),d(!0,"New item added — click Save Preview"),m("Added new item at the bottom of the list")}),(l=document.getElementById("btn-add-review"))==null||l.addEventListener("click",()=>{e.googleReviews.items.push({author:"Customer Name",meta:"Google Maps",rating:5,text:"Paste the real Google review text here.",ratingOnly:!1}),h(),d(!0,"New review added — click Save Preview")}),(n=document.getElementById("btn-download-json"))==null||n.addEventListener("click",()=>{S(),q(e),m("Downloaded site-data.json")}),(v=document.getElementById("btn-copy-json"))==null||v.addEventListener("click",async()=>{S();try{await navigator.clipboard.writeText(JSON.stringify(e,null,2)),m("Copied site-data.json to clipboard")}catch{m("Could not access clipboard — use Download JSON instead.")}}),(b=document.getElementById("input-import-json"))==null||b.addEventListener("change",async c=>{var U;const u=(U=c.target.files)==null?void 0:U[0];if(u){try{const k=JSON.parse(await u.text());e={...e,...k},I(e),E(),L(),f(),h(),d(!0,"Imported JSON backup"),m("Imported JSON backup and saved preview!")}catch{m("Invalid JSON file. Please choose a valid site-data.json.")}c.target.value=""}}),(i=document.getElementById("btn-reset-defaults"))==null||i.addEventListener("click",async()=>{C(),e=await T(),E(),L(),f(),h(),d(!1,"Reset to published site data"),m("Local draft cleared — showing published data.")})}M();
