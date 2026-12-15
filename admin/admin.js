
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

function makeField(label, value, type = 'text') {
  const wrapper = document.createElement('div');
  wrapper.className = 'field';

  const caption = document.createElement('label');
  caption.textContent = label;

  const input = document.createElement('input');
  input.type = type;
  input.value = value || '';
  input.placeholder = label;

  caption.appendChild(input);
  wrapper.appendChild(caption);

  return { wrapper, input };
}


function makeTextArea(label, value) {
  const wrapper = document.createElement('div');
  wrapper.className = 'field';

  const caption = document.createElement('label');
  caption.textContent = label;

  const input = document.createElement('textarea');
  input.value = value || '';
  input.placeholder = label;
  input.rows = 4;

  caption.appendChild(input);
  wrapper.appendChild(caption);

  return { wrapper, input };
}


// EDITOR VISUAL DE PORTADA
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
    const field = makeField(label, value[key]);
    section.appendChild(field.wrapper);
    inputs[key] = field.input;
  });

  const imageTitle = document.createElement('h3');
  imageTitle.textContent = 'Imagen de portada';

  const imageField = makeField('Imagen de portada', value.imagen, 'url');
  imageField.input.placeholder = 'Pega aquí la URL de la imagen';

  const preview = document.createElement('img');
  preview.alt = 'Vista previa de portada';
  preview.style.cssText = 'display:block;max-width:100%;max-height:240px;object-fit:cover;border-radius:12px;margin:12px 0;';
  preview.hidden = !value.imagen;
  if (value.imagen) preview.src = value.imagen;

  imageField.input.addEventListener('input', () => {
    preview.src = imageField.input.value;
    preview.hidden = !imageField.input.value;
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
    imageField.input.value = uploaded;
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
      imagen: imageField.input.value.trim()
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
    imageField.wrapper,
    useUploaded,
    preview,
    save,
    msg
  );

  return section;
}

// EDITOR VISUAL DE EVENTOS
function eventosEditor(value) {
  const section = document.createElement('section');
  section.className = 'panel';

  const title = document.createElement('h2');
  title.textContent = 'Eventos y torneos';

  const description = document.createElement('p');
  description.textContent = 'Añade, edita o elimina eventos. Puedes elegir cuáles aparecerán como destacados.';

  const list = document.createElement('div');
  list.className = 'events-editor-list';

  const add = document.createElement('button');
  add.type = 'button';
  add.textContent = '+ Añadir evento';

  const save = document.createElement('button');
  save.type = 'button';
  save.textContent = 'Guardar eventos';

  const msg = document.createElement('p');
  msg.className = 'message';

  let events = Array.isArray(value.eventos)
    ? value.eventos.map(event => ({ ...event }))
    : [];

  function renderEvents() {
    list.replaceChildren();

    if (events.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = 'Todavía no tienes eventos. Pulsa «Añadir evento» para comenzar.';
      list.appendChild(empty);
    }

    events.forEach((event, index) => {
      const card = document.createElement('div');
      card.className = 'panel event-card';
      card.style.cssText = 'margin:18px 0;padding:20px;';

      const heading = document.createElement('h3');
      heading.textContent = `Evento ${index + 1}`;

      const titleField = makeField('Nombre del evento', event.titulo);
      const dateField = makeField('Fecha', event.fecha);
      const placeField = makeField('Lugar', event.lugar);
      const imageField = makeField('URL de la fotografía', event.imagen, 'url');

      imageField.input.placeholder = 'Pega aquí la URL de la imagen';

      const preview = document.createElement('img');
      preview.alt = 'Vista previa del evento';
      preview.style.cssText = 'display:block;max-width:100%;width:320px;max-height:180px;object-fit:cover;border-radius:10px;margin:12px 0;';
      preview.hidden = !event.imagen;

      if (event.imagen) preview.src = event.imagen;

      imageField.input.addEventListener('input', () => {
        preview.src = imageField.input.value;
        preview.hidden = !imageField.input.value;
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

        imageField.input.value = uploaded;
        preview.src = uploaded;
        preview.hidden = false;
      });

      const featuredWrapper = document.createElement('div');
      featuredWrapper.className = 'field';

      const featuredLabel = document.createElement('label');
      const featured = document.createElement('input');
      featured.type = 'checkbox';
      featured.checked = event.destacado !== false;
      featured.style.cssText = 'width:auto;margin-right:10px;';

      featuredLabel.append(featured, document.createTextNode('Mostrar como evento destacado'));
      featuredWrapper.appendChild(featuredLabel);

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Eliminar evento';
      remove.style.cssText = 'background:#9b3030;margin-top:12px;';

      remove.addEventListener('click', () => {
        if (!confirm(`¿Quieres eliminar el evento "${titleField.input.value}"?`)) return;

        events.splice(index, 1);
        renderEvents();
      });

      card.append(
        heading,
        titleField.wrapper,
        dateField.wrapper,
        placeField.wrapper,
        imageField.wrapper,
        useUploaded,
        preview,
        featuredWrapper,
        remove
      );

      list.appendChild(card);

      event._inputs = {
        titulo: titleField.input,
        fecha: dateField.input,
        lugar: placeField.input,
        imagen: imageField.input,
        destacado: featured
      };
    });
  }

  add.addEventListener('click', () => {
    events.push({
      titulo: '',
      fecha: '',
      lugar: '',
      imagen: '',
      destacado: true
    });

    renderEvents();
    msg.textContent = 'Nuevo evento añadido. Completa sus datos y guarda los cambios.';
  });

  save.addEventListener('click', async () => {
    const content = {
      eventos: events.map(event => {
        const fields = event._inputs;

        const updated = fields ? {
          titulo: fields.titulo.value.trim(),
          fecha: fields.fecha.value.trim(),
          lugar: fields.lugar.value.trim(),
          imagen: fields.imagen.value.trim(),
          destacado: fields.destacado.checked
        } : { ...event };

        delete updated._inputs;

        return updated;
      })
    };

    const incomplete = content.eventos.some(event =>
      !event.titulo || !event.fecha || !event.lugar
    );

    if (incomplete) {
      msg.textContent = 'Completa el nombre, la fecha y el lugar de todos los eventos.';
      return;
    }

    const invalidImage = content.eventos.some(event =>
      event.imagen && !/^https?:\/\//i.test(event.imagen)
    );

    if (invalidImage) {
      msg.textContent = 'Hay una URL de imagen que no parece válida.';
      return;
    }

    await saveSection('eventos', content, msg);
  });

  section.append(title, description, list, add, save, msg);

  renderEvents();

  return section;
}


// EDITOR VISUAL DE PRODUCTOS
function productosEditor(value) {
  const section = document.createElement('section');
  section.className = 'panel';

  const title = document.createElement('h2');
  title.textContent = 'Productos';

  const description = document.createElement('p');
  description.textContent = 'Añade, modifica o elimina los productos y servicios que ofreces.';

  const list = document.createElement('div');

  const add = document.createElement('button');
  add.type = 'button';
  add.textContent = '+ Añadir producto';

  const save = document.createElement('button');
  save.type = 'button';
  save.textContent = 'Guardar productos';

  const msg = document.createElement('p');
  msg.className = 'message';

  let products = Array.isArray(value.productos)
    ? value.productos.map(product => ({ ...product }))
    : [];

  function renderProducts() {
    list.replaceChildren();

    if (products.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = 'Todavía no tienes productos. Pulsa «Añadir producto» para comenzar.';
      list.appendChild(empty);
    }

    products.forEach((product, index) => {
      const card = document.createElement('div');
      card.className = 'panel';
      card.style.cssText = 'margin:18px 0;padding:20px;';

      const heading = document.createElement('h3');
      heading.textContent = `Producto ${index + 1}`;

      const nameField = makeField('Nombre del producto', product.nombre);
      const priceField = makeField('Precio', product.precio);
      const detailField = makeField('Descripción', product.detalle);
      const imageField = makeField('URL de la fotografía', product.imagen, 'url');

      imageField.input.placeholder = 'Pega aquí la URL de la imagen';

      const preview = document.createElement('img');
      preview.alt = 'Vista previa del producto';
      preview.style.cssText = 'display:block;width:320px;max-width:100%;max-height:180px;object-fit:cover;border-radius:10px;margin:12px 0;';
      preview.hidden = !product.imagen;

      if (product.imagen) preview.src = product.imagen;

      imageField.input.addEventListener('input', () => {
        preview.src = imageField.input.value;
        preview.hidden = !imageField.input.value;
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

        imageField.input.value = uploaded;
        preview.src = uploaded;
        preview.hidden = false;
      });

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Eliminar producto';
      remove.style.cssText = 'background:#9b3030;margin-top:12px;';

      remove.addEventListener('click', () => {
        if (!confirm(`¿Quieres eliminar el producto "${nameField.input.value}"?`)) return;

        products.splice(index, 1);
        renderProducts();
      });

      card.append(
        heading,
        nameField.wrapper,
        priceField.wrapper,
        detailField.wrapper,
        imageField.wrapper,
        useUploaded,
        preview,
        remove
      );

      list.appendChild(card);

      product._inputs = {
        nombre: nameField.input,
        precio: priceField.input,
        detalle: detailField.input,
        imagen: imageField.input
      };
    });
  }

  add.addEventListener('click', () => {
    products.push({
      nombre: '',
      precio: '',
      detalle: '',
      imagen: '',
      icono: 'fas fa-camera'
    });

    renderProducts();
    msg.textContent = 'Nuevo producto añadido. Completa sus datos y guarda los cambios.';
  });

  save.addEventListener('click', async () => {
    const content = {
      productos: products.map(product => {
        const fields = product._inputs;

        const updated = fields ? {
          ...product,
          nombre: fields.nombre.value.trim(),
          precio: fields.precio.value.trim(),
          detalle: fields.detalle.value.trim(),
          imagen: fields.imagen.value.trim()
        } : { ...product };

        delete updated._inputs;
        return updated;
      })
    };

    const incomplete = content.productos.some(product =>
      !product.nombre || !product.precio || !product.detalle
    );

    if (incomplete) {
      msg.textContent = 'Completa el nombre, precio y descripción de todos los productos.';
      return;
    }

    const invalidImage = content.productos.some(product =>
      product.imagen && !/^https?:\/\//i.test(product.imagen)
    );

    if (invalidImage) {
      msg.textContent = 'Hay una URL de imagen que no parece válida.';
      return;
    }

    await saveSection('productos', content, msg);
  });

  section.append(title, description, list, add, save, msg);

  renderProducts();

  return section;
}


// EDITOR VISUAL DE PRÓXIMOS EVENTOS
function proximosEditor(value) {
  const section = document.createElement('section');
  section.className = 'panel';

  const title = document.createElement('h2');
  title.textContent = 'Próximos eventos';

  const description = document.createElement('p');
  description.textContent = 'Añade y administra las próximas competencias y torneos.';

  const list = document.createElement('div');

  const add = document.createElement('button');
  add.type = 'button';
  add.textContent = '+ Añadir próximo evento';

  const save = document.createElement('button');
  save.type = 'button';
  save.textContent = 'Guardar próximos eventos';

  const msg = document.createElement('p');
  msg.className = 'message';

  let upcoming = Array.isArray(value.proximos)
    ? value.proximos.map(event => ({ ...event }))
    : [];

  function renderUpcoming() {
    list.replaceChildren();

    if (upcoming.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = 'Todavía no tienes próximos eventos. Pulsa «Añadir próximo evento» para comenzar.';
      list.appendChild(empty);
    }

    upcoming.forEach((event, index) => {
      const card = document.createElement('div');
      card.className = 'panel';
      card.style.cssText = 'margin:18px 0;padding:20px;';

      const heading = document.createElement('h3');
      heading.textContent = `Próximo evento ${index + 1}`;

      const titleField = makeField('Nombre del evento', event.titulo);
      const dateField = makeField('Fecha', event.fecha);
      const placeField = makeField('Lugar', event.lugar);
      const descriptionField = makeTextArea('Descripción del evento', event.descripcion);
      const imageField = makeField('URL de la fotografía', event.imagen, 'url');

      imageField.input.placeholder = 'Pega aquí la URL de la imagen';

      const preview = document.createElement('img');
      preview.alt = 'Vista previa del próximo evento';
      preview.style.cssText = 'display:block;width:320px;max-width:100%;max-height:180px;object-fit:cover;border-radius:10px;margin:12px 0;';
      preview.hidden = !event.imagen;

      if (event.imagen) preview.src = event.imagen;

      imageField.input.addEventListener('input', () => {
        preview.src = imageField.input.value;
        preview.hidden = !imageField.input.value;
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

        imageField.input.value = uploaded;
        preview.src = uploaded;
        preview.hidden = false;
      });

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Eliminar evento';
      remove.style.cssText = 'background:#9b3030;margin-top:12px;';

      remove.addEventListener('click', () => {
        if (!confirm(`¿Quieres eliminar "${titleField.input.value}"?`)) return;

        upcoming.splice(index, 1);
        renderUpcoming();
      });

        card.append(
          heading,
          titleField.wrapper,
         dateField.wrapper,
         placeField.wrapper,
         descriptionField.wrapper,
         imageField.wrapper,
         useUploaded,
         preview,
         remove
        );

      list.appendChild(card);

      event._inputs = {
        titulo: titleField.input,
        fecha: dateField.input,
        lugar: placeField.input,
        descripcion: descriptionField.input,
        imagen: imageField.input
      };
    });
  }

    add.addEventListener('click', () => {
      upcoming.push({
        titulo: '',
        fecha: '',
        lugar: '',
        descripcion: '',
        imagen: ''
      });

  renderUpcoming();
  msg.textContent = 'Nuevo evento añadido. Completa sus datos y guarda los cambios.';
});

  save.addEventListener('click', async () => {
    const content = {
      proximos: upcoming.map(event => {
        const fields = event._inputs;

        const updated = fields ? {
          titulo: fields.titulo.value.trim(),
          fecha: fields.fecha.value.trim(),
          lugar: fields.lugar.value.trim(),
          descripcion: fields.descripcion.value.trim(),
          imagen: fields.imagen.value.trim()
        } : { ...event };

        delete updated._inputs;
        return updated;
      })
    };

    const incomplete = content.proximos.some(event =>
      !event.titulo || !event.fecha || !event.lugar
    );

    if (incomplete) {
      msg.textContent = 'Completa el nombre, la fecha y el lugar de todos los eventos.';
      return;
    }

    const invalidImage = content.proximos.some(event =>
      event.imagen && !/^https?:\/\//i.test(event.imagen)
    );

    if (invalidImage) {
      msg.textContent = 'Hay una URL de imagen que no parece válida.';
      return;
    }

    await saveSection('proximos', content, msg);
  });

  section.append(title, description, list, add, save, msg);

  renderUpcoming();

  return section;
}


// EDITOR VISUAL DE GALERÍA
function galeriaEditor(value) {
  const section = document.createElement('section');
  section.className = 'panel';

  const title = document.createElement('h2');
  title.textContent = 'Galería de fotografías';

  const description = document.createElement('p');
  description.textContent =
    'Administra las fotografías que aparecen en el visor lateral de la página principal.';

  const list = document.createElement('div');

  const add = document.createElement('button');
  add.type = 'button';
  add.textContent = '+ Añadir fotografía';

  const save = document.createElement('button');
  save.type = 'button';
  save.textContent = 'Guardar galería';

  const msg = document.createElement('p');
  msg.className = 'message';

  let photos = Array.isArray(value.fotos)
    ? value.fotos.map(photo => ({ ...photo }))
    : [];

  function renderPhotos() {
    list.replaceChildren();

    if (photos.length === 0) {
      const empty = document.createElement('p');
      empty.textContent =
        'Todavía no hay fotografías. Pulsa «Añadir fotografía» para comenzar.';
      list.appendChild(empty);
    }

    photos.forEach((photo, index) => {
      const card = document.createElement('div');
      card.className = 'panel';
      card.style.cssText = 'margin:18px 0;padding:20px;';

      const heading = document.createElement('h3');
      heading.textContent = `Fotografía ${index + 1}`;

      const titleField = makeField('Título de la fotografía', photo.titulo);
      const placeField = makeField('Lugar', photo.lugar);
      const dateField = makeField('Fecha', photo.fecha);
      const imageField = makeField(
        'URL de la fotografía',
        photo.imagen,
        'url'
      );

      imageField.input.placeholder = 'Pega aquí la URL de la imagen';

      const preview = document.createElement('img');
      preview.alt = 'Vista previa de la fotografía';
      preview.style.cssText =
        'display:block;width:320px;max-width:100%;max-height:200px;object-fit:cover;border-radius:10px;margin:12px 0;';
      preview.hidden = !photo.imagen;

      if (photo.imagen) preview.src = photo.imagen;

      imageField.input.addEventListener('input', () => {
        preview.src = imageField.input.value;
        preview.hidden = !imageField.input.value;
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

        imageField.input.value = uploaded;
        preview.src = uploaded;
        preview.hidden = false;
      });

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Eliminar fotografía';
      remove.style.cssText =
        'background:#9b3030;margin-top:12px;';

      remove.addEventListener('click', () => {
        if (!confirm('¿Quieres eliminar esta fotografía de la galería?')) {
          return;
        }

        photos.splice(index, 1);
        renderPhotos();
      });

      card.append(
        heading,
        titleField.wrapper,
        placeField.wrapper,
        dateField.wrapper,
        imageField.wrapper,
        useUploaded,
        preview,
        remove
      );

      list.appendChild(card);

      photo._inputs = {
        titulo: titleField.input,
        lugar: placeField.input,
        fecha: dateField.input,
        imagen: imageField.input
      };
    });
  }

  add.addEventListener('click', () => {
    photos.push({
      titulo: '',
      lugar: '',
      fecha: '',
      imagen: ''
    });

    renderPhotos();
    msg.textContent =
      'Fotografía añadida. Completa sus datos y guarda los cambios.';
  });

  save.addEventListener('click', async () => {
    const content = {
      fotos: photos.map(photo => {
        const fields = photo._inputs;

        const updated = fields ? {
          titulo: fields.titulo.value.trim(),
          lugar: fields.lugar.value.trim(),
          fecha: fields.fecha.value.trim(),
          imagen: fields.imagen.value.trim()
        } : { ...photo };

        delete updated._inputs;
        return updated;
      })
    };

    const incomplete = content.fotos.some(photo =>
      !photo.titulo || !photo.imagen
    );

    if (incomplete) {
      msg.textContent =
        'Cada fotografía necesita al menos un título y una imagen.';
      return;
    }

    const invalidImage = content.fotos.some(photo =>
      !/^https?:\/\//i.test(photo.imagen)
    );

    if (invalidImage) {
      msg.textContent = 'Hay una URL de imagen que no parece válida.';
      return;
    }

    await saveSection('galeria', content, msg);
  });

  section.append(title, description, list, add, save, msg);

  renderPhotos();

  return section;
}

// EDITOR TEMPORAL PARA LAS SECCIONES PENDIENTES
function editorCard(key, value) {
  const section = document.createElement('section');
  section.className = 'panel';

  const title = document.createElement('h2');
  title.textContent = labels[key];

  const note = document.createElement('p');
  note.textContent = 'Esta sección tendrá próximamente su propio editor visual.';

  section.append(title, note);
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
    let editor;

    if (key === 'inicio') {
      editor = portadaEditor(current.inicio || defaults.inicio);
    } else if (key === 'eventos') {
    editor = eventosEditor(current.eventos || defaults.eventos);
    } else if (key === 'productos') {
    editor = productosEditor(current.productos || defaults.productos);
    } else if (key === 'proximos') {
    editor = proximosEditor(current.proximos || defaults.proximos);
    } else if (key === 'galeria') {
  editor = galeriaEditor(current.galeria || defaults.galeria);
    } else {
    editor = editorCard(key, current[key] ?? defaults[key]);
    }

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
  say('uploadMsg', 'Imagen subida. Ahora puedes utilizarla en tus secciones.');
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
