const API = "/api";
let currentEntity = "products";
let editingId = null;
let authMode = "login";
let cache = {products: [], categories: [], suppliers: []};

const $ = (id) => document.getElementById(id);
const entityConfig = {
  products: {title:"Products", fields:[
    ["name","Product Name","text"],["category_id","Category","category"],["supplier_id","Supplier","supplier"],["price","Price (Rp)","number"],["stock","Stock Quantity","number"]
  ]},
  categories: {title:"Categories", fields:[["name","Category Name","text"]]},
  suppliers: {title:"Suppliers", fields:[["name","Supplier Name","text"],["email","Email","email"]]}
};

async function api(path, options={}) {
  const response = await fetch(`${API}${path}`, {headers:{"Content-Type":"application/json"}, ...options});
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request gagal");
  return data;
}
function toast(message){$("toast").textContent=message;$("toast").classList.add("show");setTimeout(()=>$("toast").classList.remove("show"),2500)}
function showApp(){ $("authScreen").classList.add("hidden"); $("appScreen").classList.remove("hidden"); refreshAll(); }
$("authToggle").addEventListener("click",e=>{e.preventDefault();authMode=authMode==="login"?"register":"login";$("authTitle").textContent=authMode==="login"?"Welcome back":"Create account";$("authSubmit").textContent=authMode==="login"?"Login":"Register";$("authToggleText").innerHTML=authMode==="login"?'Belum punya akun? <a href="#" id="authToggle">Register</a>':'Sudah punya akun? <a href="#" id="authToggle">Login</a>'; $("authToggle").addEventListener("click",e=>{e.preventDefault();authMode=authMode==="login"?"register":"login";$("authTitle").textContent=authMode==="login"?"Welcome back":"Create account";$("authSubmit").textContent=authMode==="login"?"Login":"Register";});});
$("authForm").addEventListener("submit",e=>{e.preventDefault();sessionStorage.setItem("ims_demo_user",$("authEmail").value);showApp();toast(authMode==="login"?"Login demo berhasil":"Register demo berhasil")});
$("logoutBtn").addEventListener("click",()=>{sessionStorage.removeItem("ims_demo_user");$("appScreen").classList.add("hidden");$("authScreen").classList.remove("hidden")});
document.querySelectorAll(".nav").forEach(btn=>btn.addEventListener("click",()=>navigate(btn.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(btn=>btn.addEventListener("click",()=>navigate(btn.dataset.goto)));
function navigate(page){
 document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
 $("pageTitle").textContent=page==="dashboard"?"Dashboard":entityConfig[page].title;
 $("dashboardPage").classList.toggle("hidden",page!=="dashboard");$("dataPage").classList.toggle("hidden",page==="dashboard");
 if(page!=="dashboard"){currentEntity=page;$("tableTitle").textContent=entityConfig[page].title;renderTable();} else refreshDashboard();
}
async function refreshAll(){try{for(const entity of Object.keys(cache))cache[entity]=await api(`/${entity}`);refreshDashboard();renderTable()}catch(e){toast(e.message)}}
function refreshDashboard(){
 $("totalProducts").textContent=cache.products.length;$("totalCategories").textContent=cache.categories.length;$("totalSuppliers").textContent=cache.suppliers.length;$("lowStock").textContent=cache.products.filter(p=>Number(p.stock)<10).length;
 $("recentProducts").innerHTML=tableHTML("products",cache.products.slice(-5).reverse(),false);
}
function tableHTML(entity,rows,withActions=true){
 if(!rows.length)return '<div class="empty">Belum ada data.</div>';
 let columns=entity==="products"?["id","name","category_id","supplier_id","price","stock"]:entity==="categories"?["id","name"]:["id","name","email"];
 let labels={id:"ID",name:entity==="products"?"Product Name":entity==="categories"?"Category Name":"Supplier Name",category_id:"Category ID",supplier_id:"Supplier ID",price:"Price (Rp)",stock:"Stock",email:"Email"};
 return `<div style="overflow-x:auto"><table><thead><tr>${columns.map(c=>`<th>${labels[c]}</th>`).join("")}${withActions?"<th>Action</th>":""}</tr></thead><tbody>${rows.map(r=>`<tr>${columns.map(c=>`<td>${escapeHTML(r[c]??"")}</td>`).join("")}${withActions?`<td><div class="actions"><button class="edit" onclick="openEdit(${r.id})">Edit</button><button class="delete" onclick="removeRecord(${r.id})">Delete</button></div></td>`:""}</tr>`).join("")}</tbody></table></div>`;
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderTable(){const q=$("searchInput").value.toLowerCase();const rows=cache[currentEntity].filter(r=>JSON.stringify(r).toLowerCase().includes(q));$("tableContainer").innerHTML=tableHTML(currentEntity,rows)}
$("searchInput").addEventListener("input",renderTable);
$("addBtn").addEventListener("click",()=>openDialog());
$("closeDialog").addEventListener("click",()=>$("recordDialog").close());$("cancelDialog").addEventListener("click",()=>$("recordDialog").close());
function openDialog(record=null){
 editingId=record?record.id:null;$("dialogTitle").textContent=record?"Edit "+entityConfig[currentEntity].title:"Add "+entityConfig[currentEntity].title;
 $("formFields").innerHTML=entityConfig[currentEntity].fields.map(([key,label,type])=>{
  if(type==="category"||type==="supplier"){let entity=type==="category"?"categories":"suppliers";return `<label>${label}</label><select name="${key}" required>${cache[entity].map(x=>`<option value="${x.id}" ${record&&Number(record[key])===x.id?"selected":""}>${escapeHTML(x.name)}</option>`).join("")}</select>`}
  return `<label>${label}</label><input name="${key}" type="${type}" ${type==="number"?'min="0" step="any"':""} value="${record?escapeHTML(record[key]??""):""}" required>`;
 }).join("");
 $("recordDialog").showModal();
}
window.openEdit=id=>{const record=cache[currentEntity].find(x=>x.id===id);openDialog(record)};
window.removeRecord=async id=>{if(!confirm("Hapus data ini?"))return;try{await api(`/${currentEntity}/${id}`,{method:"DELETE"});await refreshAll();toast("Data berhasil dihapus")}catch(e){toast(e.message)}};
$("recordForm").addEventListener("submit",async e=>{
 e.preventDefault();const form=new FormData(e.target);const payload=Object.fromEntries(form.entries());
 for(const key of ["category_id","supplier_id","price","stock"])if(payload[key]!==undefined)payload[key]=Number(payload[key]);
 try{await api(`/${currentEntity}${editingId?"/"+editingId:""}`,{method:editingId?"PUT":"POST",body:JSON.stringify(payload)});$("recordDialog").close();e.target.reset();await refreshAll();renderTable();toast("Data berhasil disimpan")}catch(err){toast(err.message)}
});
if(sessionStorage.getItem("ims_demo_user"))showApp();
