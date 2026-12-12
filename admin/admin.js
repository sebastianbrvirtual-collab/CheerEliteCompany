import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const URL='https://znyxkxlkqtbzfehatutf.supabase.co';const KEY='sb_publishable_jZTpFKKroUfYtQvKTsnUEg_JZZEQ3YQ';const BUCKET='imagenes';const supabase=createClient(URL,KEY);
const defaults={
 inicio:{etiqueta:'CAPTURAMOS LA PASIÓN DEL DEPORTE',titulo:'Tus momentos deportivos,',destacado:'en imágenes',subtitulo:'Explora nuestra galería de eventos de Cheerleading.',imagen:''},
 eventos:{eventos:[
  {titulo:'Campeonato Nacional de Porristas',fecha:'12 Oct 2025',lugar:'Bogotá, Colombia',imagen:'',destacado:true},
  {titulo:'Torneo de Gimnasia Artística',fecha:'28 Sep 2025',lugar:'Medellín, Colombia',imagen:'',destacado:true},
  {titulo:'Open Cheer Challenge',fecha:'14 Sep 2025',lugar:'Cali, Colombia',imagen:'',destacado:true},
  {titulo:'Copa de Gimnasia Rítmica',fecha:'30 Ago 2025',lugar:'Bucaramanga, Colombia',imagen:'',destacado:true},
  {titulo:'Ganadores Cheerleading - Torneo',fecha:'28 Sep 2025',lugar:'Medellín, Colombia',imagen:'',destacado:true},
  {titulo:'Campeonato Nacional de Cheerleading',fecha:'12 Oct 2025',lugar:'Bogotá, Colombia',imagen:'',destacado:true},
  {titulo:'Regional de Cheerleading - Valle',fecha:'14 Sep 2025',lugar:'Cali, Colombia',imagen:'',destacado:false},
  {titulo:'Copa Santander de Cheerleading',fecha:'30 Ago 2025',lugar:'Bucaramanga, Colombia',imagen:'',destacado:false}
 ]},
 productos:{productos:[
  {nombre:'Paquete Digital',precio:'$120.000',detalle:'15 fotos editadas en alta resolución',imagen:'',icono:'fas fa-camera'},
  {nombre:'Impresión Fine Art',precio:'$85.000',detalle:'Impresión 30x40 cm en papel mate',imagen:'',icono:'fas fa-print'},
  {nombre:'Sesión Personalizada',precio:'$250.000',detalle:'1 hora de sesión + 25 fotos',imagen:'',icono:'fas fa-clock'}
 ]},
 proximos:{proximos:[
  {titulo:'Copa Nacional de Cheerleading',fecha:'15 Nov 2026',lugar:'Medellín, Colombia',imagen:''},
  {titulo:'Torneo de Gimnasia Artística',fecha:'06 Dic 2026',lugar:'Bogotá, Colombia',imagen:''},
  {titulo:'Open Cheer Challenge 2027',fecha:'24 Ene 2027',lugar:'Cali, Colombia',imagen:''},
  {titulo:'Copa de Gimnasia Rítmica',fecha:'21 Feb 2027',lugar:'Bucaramanga, Colombia',imagen:''}
 ]},
 galeria:{fotos:[]}
};
const labels={inicio:'Portada',eventos:'Eventos y torneos',productos:'Productos',proximos:'Próximos eventos',galeria:'Galería'};const $=id=>document.getElementById(id);const say=(id,msg)=>$(id).textContent=msg;
function editorCard(key,value){const section=document.createElement('section');section.className='panel';const head=document.createElement('div');head.className='editor-head';const h=document.createElement('h2');h.textContent=labels[key];const save=document.createElement('button');save.textContent='Guardar cambios';head.append(h,save);const note=document.createElement('p');note.textContent='Edita el contenido en formato JSON. Mantén las llaves y comillas. Para imágenes, pega la URL pública en la propiedad imagen.';const area=document.createElement('textarea');area.spellcheck=false;area.value=JSON.stringify(value,null,2);area.setAttribute('aria-label','JSON '+labels[key]);const msg=document.createElement('p');msg.className='message';save.addEventListener('click',async()=>{try{const parsed=JSON.parse(area.value);const {error}=await supabase.from('contenido_web').upsert({seccion:key,contenido:parsed,actualizado_en:new Date().toISOString()},{onConflict:'seccion'});if(error)throw error;msg.textContent='Guardado correctamente. Los cambios ya están disponibles en la web.';}catch(e){msg.textContent='No se pudo guardar: '+(e.message||'revisa el JSON.');}});section.append(head,note,area,save,msg);return section;}
async function showEditors(){const {data,error}=await supabase.from('contenido_web').select('seccion,contenido');if(error){alert('No se pudo leer contenido: '+error.message);return;}const current={...defaults};for(const row of data||[])current[row.seccion]=row.contenido;const host=$('editors');host.replaceChildren();Object.keys(labels).forEach(k=>host.appendChild(editorCard(k,current[k]??defaults[k])));}
async function sessionUI(){const {data:{session}}=await supabase.auth.getSession();$('loginPanel').hidden=!!session;$('adminPanel').hidden=!session;if(session)await showEditors();}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();say('loginMsg','Iniciando sesión…');const {error}=await supabase.auth.signInWithPassword({email:$('email').value,password:$('password').value});if(error){say('loginMsg','No se pudo iniciar sesión: '+error.message);return;}say('loginMsg','');await sessionUI();});
$('logoutBtn').addEventListener('click',async()=>{await supabase.auth.signOut();await sessionUI();});
$('uploadBtn').addEventListener('click',async()=>{const file=$('imageFile').files[0];if(!file){say('uploadMsg','Selecciona primero una imagen.');return;}if(!file.type.startsWith('image/')){say('uploadMsg','El archivo debe ser una imagen.');return;}const folder=($('imageFolder').value||'contenido').replace(/^\/+|\/+$/g,'').replace(/[^a-zA-Z0-9/_-]/g,'');const safe=file.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]/g,'-');const path=`${folder}/${Date.now()}-${safe}`;say('uploadMsg','Subiendo imagen…');const {error}=await supabase.storage.from(BUCKET).upload(path,file,{cacheControl:'3600',upsert:false,contentType:file.type});if(error){say('uploadMsg','Error al subir: '+error.message);return;}const {data}=supabase.storage.from(BUCKET).getPublicUrl(path);$('uploadedUrl').value=data.publicUrl;say('uploadMsg','Imagen subida. Copia la URL y pégala en el contenido.');});
$('copyUrlBtn').addEventListener('click',async()=>{const value=$('uploadedUrl').value;if(!value)return;try{await navigator.clipboard.writeText(value);say('uploadMsg','URL copiada.');}catch{$('uploadedUrl').select();say('uploadMsg','Selecciona y copia la URL.');}});
supabase.auth.onAuthStateChange(()=>{setTimeout(sessionUI,0);});sessionUI();