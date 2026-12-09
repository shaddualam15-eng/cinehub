/sb_publishable_0jHD4_7fN6u_7oRAE9Bc3Q_TL4UOD7m*
 * CineHub configuration:
 * 1. Create a Supabase project.
 * 2. Paste your Project URL and anon/publishable key below.
 * Never paste a service_role/secret key into this public file.
 */
const SUPABASE_URL = "https://gzjnyjeecbrgfbotjmty.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_0jHD4_7fN6u_7oRAE9Bc3Q_TL4UOD7m";

const hasConfig = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("PASTE_") &&
  !SUPABASE_ANON_KEY.includes("PASTE_");
const db = hasConfig && window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const sampleMovies = [
  {id:"sample-1",title:"Add your first film",year:2026,category:"Independent",language:"English",
   poster:"https://placehold.co/600x900/202b40/ffffff?text=CineHub",description:"Connect Supabase and add a film you are authorized to distribute.",download_url:null}
];
let movies = sampleMovies;
let currentUser = null;

const $ = id => document.getElementById(id);
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(message){
  $("toast").textContent=message;$("toast").classList.add("show");
  setTimeout(()=>$("toast").classList.remove("show"),2600);
}
function safeHttps(raw){
  try{const u=new URL(raw);return u.protocol==="https:"?u.href:null}catch{return null}
}
function render(){
  const q=$("search").value.trim().toLowerCase();
  const cat=$("category").value;
  const filtered=movies.filter(m=>{
    const hay=[m.title,m.category,m.language,m.description].join(" ").toLowerCase();
    return (!q||hay.includes(q))&&(cat==="All"||m.category===cat);
  });
  $("movie-count").textContent=`${filtered.length} ${filtered.length===1?"movie":"movies"}`;
  $("movie-grid").innerHTML=filtered.length?filtered.map(m=>`
    <article class="movie-card">
      <img class="movie-poster" src="${escapeHTML(safeHttps(m.poster_url||m.poster)||"https://placehold.co/600x900/202a3a/ffffff?text=No+Poster")}" alt="${escapeHTML(m.title)} poster" loading="lazy">
      <div class="movie-info"><h3 title="${escapeHTML(m.title)}">${escapeHTML(m.title)}</h3>
      <p class="movie-meta">${escapeHTML(m.year||"Year unavailable")} · ${escapeHTML(m.category||"Other")}</p>
      <div class="movie-actions"><button class="button details-button" data-details="${escapeHTML(m.id)}">Details</button>
      ${m.download_url?`<button class="button download-button" data-download="${escapeHTML(m.id)}">Download</button>`:""}</div></div>
    </article>`).join(""):`<div class="empty-state">No movies found. Try another search or category.</div>`;
}
function showDetails(id){
  const m=movies.find(x=>String(x.id)===String(id));if(!m)return;
  $("details-content").innerHTML=`<img class="dialog-poster" src="${escapeHTML(safeHttps(m.poster_url||m.poster)||"https://placehold.co/600x900")}" alt="">
    <p class="eyebrow">${escapeHTML(m.category||"MOVIE")}</p><h2>${escapeHTML(m.title)}</h2>
    <p class="movie-meta">${escapeHTML(m.year||"")} ${m.language?"· "+escapeHTML(m.language):""}</p>
    <p class="dialog-description">${escapeHTML(m.description||"No description provided.")}</p>
    ${m.download_url?`<a class="button button-primary" href="${escapeHTML(safeHttps(m.download_url)||"#")}" target="_blank" rel="noopener noreferrer">Open authorized download ↗</a>`:"<p class='muted'>No authorized download is available for this title.</p>"}`;
  $("details-dialog").showModal();
}
function openDownload(id){
  const m=movies.find(x=>String(x.id)===String(id));if(!m)return;
  const url=safeHttps(m.download_url||"");
  if(!url){toast("No valid authorized download link is available.");return;}
  window.open(url,"_blank","noopener,noreferrer");
}
async function loadMovies(){
  if(!db){movies=sampleMovies;render();$("movie-count").textContent="Demo collection";return;}
  const {data,error}=await db.from("movies").select("*").eq("published",true).order("created_at",{ascending:false});
  if(error){console.error(error);toast("Could not load catalog. Check Supabase setup.");return;}
  movies=data||[];render();
}
async function checkAdmin(){
  if(!db)return false;
  const {data:{user}}=await db.auth.getUser();currentUser=user;
  if(!user)return false;
  const {data,error}=await db.from("profiles").select("role").eq("id",user.id).maybeSingle();
  if(error){console.error(error);return false;}
  return data?.role==="admin";
}
async function refreshAdmin(){
  const allowed=await checkAdmin();
  $("auth-panel").hidden=allowed;$("dashboard").hidden=!allowed;
  if(allowed)renderAdmin();
}
function renderAdmin(){
  $("admin-movies").innerHTML=movies.map(m=>`<div class="admin-row"><span>${escapeHTML(m.title)}</span><span><button data-edit="${escapeHTML(m.id)}">Edit</button><button data-delete="${escapeHTML(m.id)}">Delete</button></span></div>`).join("")||"<p class='muted'>No published listings yet.</p>";
}
function resetMovieForm(){$("movie-form").reset();$("movie-id").value="";}
function editMovie(id){
  const m=movies.find(x=>String(x.id)===String(id));if(!m)return;
  $("movie-id").value=m.id;$("movie-title").value=m.title||"";$("movie-year").value=m.year||"";
  $("movie-category").value=m.category||"Independent";$("movie-language").value=m.language||"";
  $("movie-poster").value=m.poster_url||"";$("movie-description").value=m.description||"";
  $("movie-download").value=m.download_url||"";$("movie-authorized").checked=false;
  toast("Editing listing. Reconfirm distribution rights before saving.");
}
async function saveMovie(e){
  e.preventDefault();
  if(!db){toast("Connect Supabase before adding public listings.");return;}
  const authorized=$("movie-authorized").checked;
  if(!authorized){toast("Please confirm you have distribution rights.");return;}
  const poster=safeHttps($("movie-poster").value);
  const download=$("movie-download").value.trim()?safeHttps($("movie-download").value):null;
  if(!poster||($("movie-download").value.trim()&&!download)){toast("Use valid HTTPS poster and download URLs.");return;}
  const payload={title:$("movie-title").value.trim(),year:$("movie-year").value?Number($("movie-year").value):null,
    category:$("movie-category").value,language:$("movie-language").value.trim()||null,
    poster_url:poster,description:$("movie-description").value.trim()||null,
    download_url:download,published:true};
  const id=$("movie-id").value;
  const result=id?await db.from("movies").update(payload).eq("id",id):await db.from("movies").insert(payload);
  if(result.error){console.error(result.error);toast("Save failed. Confirm admin role and database policies.");return;}
  resetMovieForm();await loadMovies();renderAdmin();toast("Movie listing saved.");
}
async function deleteMovie(id){
  if(!db||!confirm("Delete this movie listing?"))return;
  const {error}=await db.from("movies").delete().eq("id",id);
  if(error){console.error(error);toast("Delete failed. Check admin permissions.");return;}
  await loadMovies();renderAdmin();toast("Listing deleted.");
}

document.addEventListener("click",e=>{
  const d=e.target.closest("[data-details]");if(d)showDetails(d.dataset.details);
  const dl=e.target.closest("[data-download]");if(dl)openDownload(dl.dataset.download);
  const ed=e.target.closest("[data-edit]");if(ed)editMovie(ed.dataset.edit);
  const del=e.target.closest("[data-delete]");if(del)deleteMovie(del.dataset.delete);
  const close=e.target.closest("[data-close]");if(close)$(close.dataset.close).close();
});
$("search").addEventListener("input",render);$("category").addEventListener("change",render);
$("year").textContent=new Date().getFullYear();
$("admin-open").addEventListener("click",async()=>{$("admin-dialog").showModal();if(db)await refreshAdmin();else{$("auth-message").textContent="Supabase is not configured yet. Follow SETUP.md."; $("auth-panel").hidden=false;$("dashboard").hidden=true;}});
$("login-form").addEventListener("submit",async e=>{
  e.preventDefault();if(!db){$("auth-message").textContent="Configure Supabase first.";return;}
  const {error}=await db.auth.signInWithPassword({email:$("admin-email").value,password:$("admin-password").value});
  if(error){$("auth-message").textContent=error.message;return;}
  await refreshAdmin();if($("dashboard").hidden)$("auth-message").textContent="This account does not have admin access.";
});
$("logout").addEventListener("click",async()=>{await db.auth.signOut();currentUser=null;$("dashboard").hidden=true;$("auth-panel").hidden=false;toast("Signed out.");});
$("movie-form").addEventListener("submit",saveMovie);$("reset-form").addEventListener("click",resetMovieForm);
loadMovies();
