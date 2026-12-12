
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const URL = 'https://znyxkxlkqtbzfehatutf.supabase.co';
const KEY = 'sb_publishable_jZTpFKKroUfYtQvKTsnUEg_JZZEQ3YQ';
const BUCKET = 'imagenes';
const supabase = createClient(URL, KEY);

const defaults = {
  inicio: {
    etiqueta: 'CAPTURAMOS LA PASIÓN DEL DEPORTE',
    titulo: 'Tus momentos deportivos,',
    destacado: 'en imágenes',
    subtitulo: 'Explora nuestra galería de eventos de Cheerleading.',
    imagen: ''
  },
  eventos: { eventos: [] },
  productos: { productos: [] },
  proximos: { proximos: [] },
  galeria: { fotos: [] }
};

const labels = {
  inicio: 'Portada',
  eventos: 'Eventos y torneos',
  productos: 'Productos',
  proximos: 'Próximos eventos',
  galeria: 'Galería'
};

const $ = id => document.getElementById(id);
const say = (id, msg) => $(id).textContent = msg;

function saveSection(key, content, msg) {
  return supabase.from('contenido_web').upsert({
    seccion: key,
    contenido: content,
    actualizado_en: new Date().toISOString()
  }, { onConflict: 'seccion' }).then(({ error }) => {
    if (error) throw error;
    msg.textContent = '¡Cambios guardados correctamente!';
  }).catch(error => {
    msg.textContent = 'No se pudo guardar: ' + error.message;
  });
}

// Editor visual de portada
function portadaEditor(value) {
  const section = document.createElement('section');
  section.className = 'panel';

  const title = document.createElement('h2');
  title.textContent = 'Portada';

  const description = document.createElement('p');
  description.textContent = 'Modifica los textos y la imagen principal de tu página.';

  const fields = [
    ['etiqueta', 'Texto superior'],
    ['titulo', 'Título principal'],
    ['destacado', 'Texto destacado'],
    ['subtitulo', 'Descripción']
  ];

  const inputs = {};

  fields.forEach(([key, label]) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'field';

    const caption = document.createElement('label');
    caption.textContent = label;

    const input = document.createElement('input');
    input.type = 'text';
    input.value = value[key] || '';
    input.placeholder = label;

    caption.appendChild(input);
    wrapper.appendChild(caption);
    section.appendChild(wrapper);

    inputs[key] = input;
  });

  const imageTitle = document.createElement('h3');
  imageTitle.textContent = 'Imagen de portada';

  const imageInput = document.createElement('input');
  imageInput.type = 'url';
  imageInput.placeholder = 'URL de la imagen';
  imageInput.value = value.imagen || '';

  const preview = document.createElement('img');
  preview.alt = 'Vista previa de portada';
  preview.style.cssText = 'display:block;max-width:100%;max-height:240px;object-fit:cover;border-radius:12px;margin:12px 0;';
  preview.hidden = !imageInput.value;
  if (imageInput.value) preview.src = imageInput.value;

  imageInput.addEventListener('input', () => {
    preview.src = imageInput.value;
    preview.hidden = !imageInput.value;
  });

  const useUploaded = document.createElement('button');
  useUploaded.type = 'button';
  useUploaded.textContent = 'Usar última imagen subida';

  useUploaded.addEventListener('click', () => {
    const uploaded = $('uploadedUrl').value;
    if (!uploaded) {
      alert('Primero sube una imagen en el apartado Imágenes.');
      return;
    }
    imageInput.value = uploaded;
    preview.src = uploaded;
    preview.hidden = false;
  });

  const save = document.createElement('button');
  save.type = 'button';
  save.textContent = 'Guardar portada';

  const msg = document.createElement('p');
  msg.className = 'message';

  save.addEventListener('click', () => {
    const content = {
      etiqueta: inputs.etiqueta.value,
      titulo: inputs.titulo.value,
      destacado: inputs.destacado.value,
      subtitulo: inputs.subtitulo.value,
      imagen: imageInput.value.trim()
    };

    if (content.imagen && !/^https?:\/\//i.test(content.imagen)) {
      msg.textContent = 'La URL de la imagen no parece válida.';
      return;
    }

    saveSection('inicio', content, msg);
  });

  section.append(
    title,
    description,
    imageTitle,
    imageInput,
    useUploaded,
    preview,
    save,
    msg
  );

  return section;
}

// Editor JSON para las demás secciones
function editorCard(key, value) {
  const section = document.createElement('section');
  section.className = 'panel';

  const head = document.createElement('div');
  head.className = 'editor-head';

  const h = document.createElement('h2');
  h.textContent = labels[key];

  const save = document.createElement('button');
  save.textContent = 'Guardar cambios';

  head.append(h, save);

  const note = document.createElement('p');
  note.textContent = 'Edita el contenido de esta sección.';

  const area = document.createElement('textarea');
  area.spellcheck = false;
  area.value = JSON.stringify(value, null, 2);

  const msg = document.createElement('p');
  msg.className = 'message';

  save.addEventListener('click', async () => {
    try {
      const parsed = JSON.parse(area.value);
      await saveSection(key, parsed, msg);
    } catch (error) {
      msg.textContent = 'Revisa el formato del contenido: ' + error.message;
    }
  });

  section.append(head, note, area, save, msg);
  return section;
}

async function showEditors() {
  const { data, error } = await supabase
    .from('contenido_web')
    .select('seccion,contenido');

  if (error) {
    alert('No se pudo leer contenido: ' + error.message);
    return;
  }

  const current = { ...defaults };

  for (const row of data || []) {
    current[row.seccion] = row.contenido;
  }

  const host = $('editors');
  host.replaceChildren();

  Object.keys(labels).forEach(key => {
    const editor = key === 'inicio'
      ? portadaEditor(current.inicio || defaults.inicio)
      : editorCard(key, current[key] ?? defaults[key]);

    host.appendChild(editor);
  });
}

async function sessionUI() {
  const { data: { session } } = await supabase.auth.getSession();

  $('loginPanel').hidden = !!session;
  $('adminPanel').hidden = !session;

  if (session) await showEditors();
}

$('loginForm').addEventListener('submit', async event => {
  event.preventDefault();
  say('loginMsg', 'Iniciando sesión…');

  const { error } = await supabase.auth.signInWithPassword({
    email: $('email').value,
    password: $('password').value
  });

  if (error) {
    say('loginMsg', 'No se pudo iniciar sesión: ' + error.message);
    return;
  }

  say('loginMsg', '');
  await sessionUI();
});

$('logoutBtn').addEventListener('click', async () => {
  await supabase.auth.signOut();
  await sessionUI();
});

$('uploadBtn').addEventListener('click', async () => {
  const file = $('imageFile').files[0];

  if (!file) {
    say('uploadMsg', 'Selecciona primero una imagen.');
    return;
  }

  if (!file.type.startsWith('image/')) {
    say('uploadMsg', 'El archivo debe ser una imagen.');
    return;
  }

  const folder = ($('imageFolder').value || 'contenido')
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-zA-Z0-9/_-]/g, '');

  const safe = file.name.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]/g, '-');

  const path = `${folder}/${Date.now()}-${safe}`;

  say('uploadMsg', 'Subiendo imagen…');

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type
    });

  if (error) {
    say('uploadMsg', 'Error al subir: ' + error.message);
    return;
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

  $('uploadedUrl').value = data.publicUrl;
  say('uploadMsg', 'Imagen subida. Ahora puedes usarla en la portada.');
});

$('copyUrlBtn').addEventListener('click', async () => {
  const value = $('uploadedUrl').value;
  if (!value) return;

  try {
    await navigator.clipboard.writeText(value);
    say('uploadMsg', 'URL copiada.');
  } catch {
    $('uploadedUrl').select();
    say('uploadMsg', 'Selecciona y copia la URL.');
  }
});

supabase.auth.onAuthStateChange(() => {
  setTimeout(sessionUI, 0);
});

sessionUI();
