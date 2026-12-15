// CheerEliteCompany: contenido público desde Supabase
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
const SUPABASE_URL = 'https://znyxkxlkqtbzfehatutf.supabase.co';
const SUPABASE_KEY = 'sb_publishable_jZTpFKKroUfYtQvKTsnUEg_JZZEQ3YQ';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storageKey: 'cheerelite-public-anon-auth',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false
  }
});
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const putText=(id,v)=>{const el=document.getElementById(id);if(el&&v!=null)el.textContent=v;};
const putHTML=(id,h)=>{const el=document.getElementById(id);if(el)el.innerHTML=h;};
function eventCard(e, featured = false) {
  return `
    <article class="evento-card">
      <div class="${featured ? 'evento-img-wrap' : 'evento-img'}">
        <img src="${esc(e.imagen || '')}" alt="${esc(e.titulo || '')}" loading="lazy">
      </div>

      <div class="evento-info">
        <span class="${featured ? 'evento-date' : 'evento-fecha'}">
          <i class="far fa-calendar"></i> ${esc(e.fecha || '')}
        </span>

        <h3 class="${featured ? 'evento-name' : ''}">
          ${esc(e.titulo || '')}
        </h3>

        <p class="${featured ? 'evento-loc' : 'evento-lugar'}">
          <i class="fas fa-map-marker-alt"></i> ${esc(e.lugar || '')}
        </p>

        ${e.descripcion ? `
          <p class="evento-descripcion">
            ${esc(e.descripcion)}
          </p>
        ` : ''}
      </div>
    </article>
  `;
}

function upcomingHomeCard(e) {
  return `
    <article class="plan-card">
      <div class="plan-header">
        <div class="plan-icon purple-icon">
          <i class="far fa-calendar"></i>
        </div>
        <div>
          <h3 class="plan-name">${esc(e.titulo || '')}</h3>
          <p class="plan-sub">${esc(e.disciplina || '')}</p>
        </div>
      </div>

      <ul class="plan-features">
        <li>
          <i class="far fa-calendar"></i>
          ${esc(e.fecha || '')}
        </li>
        <li>
          <i class="fas fa-map-marker-alt"></i>
          ${esc(e.lugar || '')}
        </li>
      </ul>

      <p class="paso-desc">${esc((e.descripcion || '').length > 120 ? e.descripcion.slice(0, 120) + '...' : e.descripcion || '')}</p>
    </article>
  `;
}

function productCard(p){return `<article class="evento-card"><div class="evento-img"><img src="${esc(p.imagen||'')}" alt="${esc(p.nombre||'')}" loading="lazy"></div><div class="evento-info"><span class="producto-precio">${esc(p.precio||'')}</span><h3>${esc(p.nombre||'')}</h3><p class="evento-lugar"><i class="${esc(p.icono||'fas fa-camera')}"></i> ${esc(p.detalle||'')}</p></div></article>`;}
async function loadContent(){
 // Limpiar contenido de prueba antes de consultar Supabase
 putHTML('gridDestacados','');
 putHTML('gridEventos','');
 putHTML('gridProximos','');
 const {data,error}=await supabase.from('contenido_web').select('seccion,contenido');
if(error){
  console.error('No se pudo cargar contenido de Supabase:',error.message);
  document.body.classList.add('contenido-listo');
  document.dispatchEvent(new Event('contenidoListo'));
  return;
}
 const c=Object.fromEntries((data||[]).map(r=>[r.seccion,r.contenido]));
 const home=c.inicio||{};putText('heroLabel',home.etiqueta);putText('heroTitle',home.titulo);putText('heroHighlight',home.destacado);putText('heroSubtitle',home.subtitulo);
 const hero=document.getElementById('heroImage');if(hero&&home.imagen)hero.src=home.imagen;
 const events=Array.isArray(c.eventos?.eventos)?c.eventos.eventos:[];const featured=events.filter(e=>e.destacado);putHTML('gridDestacados',(featured.length?featured:events.slice(0,6)).map(e=>eventCard(e,true)).join(''));putHTML('gridEventos',events.map(e=>eventCard(e)).join(''));
 const products=Array.isArray(c.productos?.productos)?c.productos.productos:[];putHTML('gridProductos',products.map(productCard).join(''));

const upcoming = Array.isArray(c.proximos?.proximos)
  ? c.proximos.proximos
  : [];

putHTML(
  'gridProximos',
  upcoming.map(e => eventCard(e)).join('')
);

// Mostrar solamente los dos eventos más próximos en el inicio
const proximosInicio = [...upcoming].sort((a, b) => {
  const fechaA = Date.parse(a.fecha) || Infinity;
  const fechaB = Date.parse(b.fecha) || Infinity;
  return fechaA - fechaB;
}).slice(0, 2);

putHTML(
  'proximosInicio',
  proximosInicio.map(e => upcomingHomeCard(e)).join('')
);

 const gallery=(c.galeria?.fotos||events).filter(x=>x?.imagen).map(x=>({...x,src:x.imagen,info:[x.lugar,x.fecha].filter(Boolean).join(' | ')}));if(gallery.length){window.cheerGallery=gallery;const img=document.getElementById('viewerImg');if(img){img.src=gallery[0].imagen;img.alt=gallery[0].titulo||'CheerEliteCompany';}const counter=document.querySelector('.viewer-counter');if(counter)counter.textContent=`1 / ${gallery.length}`;const h=document.querySelector('.viewer-caption h4');if(h)h.textContent=gallery[0].titulo||'';const p=document.querySelector('.viewer-caption p');if(p)p.textContent=[gallery[0].lugar,gallery[0].fecha].filter(Boolean).join(' | ');}
    document.body.classList.add('contenido-listo');
    document.dispatchEvent(new Event('contenidoListo'));
}

// ===========================
// SISTEMA DE LIKES CON SUPABASE
// ===========================

async function asegurarVisitante() {
  const { data: { session }, error } = await supabase.auth.getSession();

  if (error) throw error;

  if (!session) {
    const { error: loginError } = await supabase.auth.signInAnonymously();

    if (loginError) throw loginError;
  }

  const { data: { user } } = await supabase.auth.getUser();
  return user.id;
}

window.cheerLikes = {
async consultar(fotoUrl) {
  const visitanteId = await asegurarVisitante();

  const [resultadoTotal, resultadoPropio] = await Promise.all([
    supabase
      .from('fotos_likes')
      .select('id', { count: 'exact', head: true })
      .eq('foto_url', fotoUrl),

    supabase
      .from('fotos_likes')
      .select('id')
      .eq('foto_url', fotoUrl)
      .eq('visitante_id', visitanteId)
  ]);

  if (resultadoTotal.error) throw resultadoTotal.error;
  if (resultadoPropio.error) throw resultadoPropio.error;

  return {
    total: resultadoTotal.count || 0,
    liked: resultadoPropio.data.length > 0
  };
},

  async dar(fotoUrl) {
    await asegurarVisitante();

    const { data, error } = await supabase.rpc('dar_like', {
      p_foto_url: fotoUrl
    });

    if (error) throw error;

    return data;
  },

  async quitar(fotoUrl) {
    await asegurarVisitante();

    const { data, error } = await supabase.rpc('quitar_like', {
      p_foto_url: fotoUrl
    });

    if (error) throw error;

    return data;
  }
};

document.addEventListener('DOMContentLoaded',loadContent);
