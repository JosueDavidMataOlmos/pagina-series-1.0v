let series = [];  
let generoActivo = 'Todos';
let textoBusqueda = '';
let orden = '';

const cartelera = document.querySelector('.cartelera');
const cantidad = document.querySelector('.cantidad');
const sinResultados = document.querySelector('.sinResultados');
const buscador = document.querySelector('.buscador');
const generos = document.querySelector('.generos');
const selectOrden = document.querySelector('.selectOrden');
let serieAbierta = null;

/*Obtener visibles. Decisión: usamos un filter para quedarnos con las series que
coinciden con la búsqueda y con includes miramos si tienen el género elegido, porque
cada serie tiene varios géneros.*/
function obtenerVisibles() {
    
    let resultado = series.filter(({ name }) =>
        name.toLowerCase().includes(textoBusqueda)
    );

    if (generoActivo !== 'Todos') {
        resultado = resultado.filter(serie => serie.genres.includes(generoActivo));
    }

    /*Ordenar. Decisión: usamos sort sobre resultado y no sobre series, para no desordenar
    el array original. Por nombre usamos localeCompare y por puntuación de mayor a menor.*/
    if (orden === 'nombre') {
        resultado.sort((a, b) => a.name.localeCompare(b.name));
    } 
    if (orden === 'puntuacion') {
        resultado.sort((a, b) => (b.rating.average ?? 0) - (a.rating.average ?? 0));
    } 

    return resultado;
}

/*Renderizar. Decisión: usamos un forEach para crear una tarjeta por cada serie visible
y guardamos su id en data-id para saber luego en qué tarjeta se hizo click.*/
function renderizar() {

    const visibles = obtenerVisibles();

    cartelera.innerHTML = '';

    visibles.forEach((serie) => {
        const tarjeta = document.createElement('li');
        tarjeta.classList.add('col-12', 'col-sm-6', 'col-md-4', 'col-lg-3');

        tarjeta.innerHTML = `
            <article class="tarjeta card h-100" data-id="${serie.id}">
                <img src="${serie.image.medium}" class="card-img-top" alt="Imagen de ${serie.name}">
                <button class="botonFav" aria-label="Marcar ${serie.name} como favorita">
                    <i class="bi bi-heart-fill"></i>
                </button>
                <span class="nota">${serie.rating.average ?? 'Sin nota'}</span>
                <div class="card-body">
                    <h3 class="h6 card-title">${serie.name}</h3>
                    <p class="mb-0">${serie.genres.map(genero => `<span class="badge etiqueta">${genero}</span>`).join(' ')}</p>
                </div>
            </article>
        `;

        /*Decisión: si la serie es favorita le añadimos la clase activa al corazón con
        classList y el CSS se encarga del color.*/
        if (esFavorita(serie.id)) {
            tarjeta.querySelector('.botonFav').classList.add('activa');
        };

        cartelera.appendChild(tarjeta);
    });

    cantidad.textContent = visibles.length;
}

/*Buscador. Decisión: usamos el evento input porque salta cada vez que cambia el texto,
así la lista se actualiza mientras escribimos.*/
buscador.addEventListener('input', () => {
    textoBusqueda = buscador.value.toLowerCase().trim();
    renderizar();
});

/*Borrar búsqueda. Decisión: usamos keydown y si la tecla es Escape vaciamos el
buscador y volvemos a renderizar.*/
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        buscador.value = '';
        textoBusqueda = '';
        renderizar();
    }
});

/*Cargar géneros. Decisión: usamos dos forEach para recorrer los géneros de cada serie y
con includes solo añadimos los que no están repetidos, luego creamos un botón por cada uno.*/
function cargarGeneros() {

    const listaGeneros = ['Todos'];

    series.forEach(serie => {
        serie.genres.forEach(genero => {
            if (!listaGeneros.includes(genero)) {
                listaGeneros.push(genero);
            }
        });
    });

    listaGeneros.forEach(genero => {
        const boton = document.createElement('button');
        boton.classList.add('btn', 'btn-sm', 'btnGenero');
        boton.textContent = genero;

        if (genero === generoActivo) {
            boton.classList.add('activo');
        }

        generos.appendChild(boton);
    });
}

/*Filtro por género. Decisión: ponemos un solo escuchador en generos y usamos closest
para saber qué botón se clickó, le ponemos la clase activo y se la quitamos al resto.*/
generos.addEventListener('click', (e) => {
    const boton = e.target.closest('button');
    if (boton === null) return;

    generoActivo = boton.textContent;

    generos.querySelectorAll('.btnGenero').forEach(b => b.classList.remove('activo'));
    boton.classList.add('activo');

    renderizar();
});

/*Ordenar. Decisión: usamos el evento change porque salta cuando el usuario elige
otra opción del select.*/
selectOrden.addEventListener('change', (e) => {
    orden = e.target.value;
    renderizar();
});

/*Click en tarjetas. Decisión: ponemos un solo escuchador en la cartelera y con closest
y dataset.id sacamos la serie con un find. Si se clickó el corazón cambiamos el favorito,
si no abrimos la modal.*/
cartelera.addEventListener('click', (e) => {
    const tarjeta = e.target.closest('.tarjeta');
    if (tarjeta === null) return;

    const id = Number(tarjeta.dataset.id);
    const serie = series.find(series => series.id === id);

    if (e.target.closest('.botonFav')) {
        cambiarFavorito(serie);
        renderizar();
        return;
    }

    abrirModal(serie);
});

/*Ventana modal. Decisión: para abrirla y cerrarla añadimos o quitamos la clase abierto
y guardamos en serieAbierta la serie que se está mostrando.*/
const fondoModal = document.querySelector('.fondoModal');
const contenidoModal = document.querySelector('.contenidoModal');
const cuerpoModal = document.querySelector('.cuerpoModal');
const cerrarModalBtn = document.querySelector('.btnCerrarModal');

function abrirModal(serie) {
    serieAbierta = serie;
    pintarModal();
    fondoModal.classList.add('abierto');
}

function cerrarModal() {
    fondoModal.classList.remove('abierto');
    serieAbierta = null;
}

/*Pintar modal. Decisión: usamos innerHTML porque el summary de la API ya viene con
etiquetas HTML.*/
function pintarModal() {
    const serie = serieAbierta;

    cuerpoModal.innerHTML = `
        <div class="row g-3">
            <div class="col-12 col-md-4">
                <img src="${serie.image?.medium}" class="rounded" alt="Póster de ${serie.name}">
            </div>
            <div class="col-12 col-md-8">
                <h2 class="h4">${serie.name}</h2>
                <p class="mb-1"> ${serie.rating.average ?? 'Sin nota'}</p>
                <p class="mb-1">Estreno: ${serie.premiered ?? 'Desconocido'} ·  ${serie.language ?? '-'}</p>
                <p>${serie.genres.map(genero => `<span class="badge etiqueta">${genero}</span>`).join(' ')}</p>
                <div class="resumen">${serie.summary ?? '<p>Sin resumen.</p>'}</div>
                <button class="btnFavModal btn btnPrincipal">
                    ${esFavorita(serie.id) ? 'Quitar de favoritas' : 'Añadir a favoritas'}
                </button>
            </div>
        </div>
    `;
}

/*Favorito desde la modal. Decisión: escuchamos en cuerpoModal porque el botón se crea
de nuevo cada vez que se pinta la modal, luego actualizamos la modal y las tarjetas.*/
cuerpoModal.addEventListener('click', (e) => {
    if (e.target.closest('.btnFavModal')) {
        cambiarFavorito(serieAbierta);
        pintarModal();
        renderizar();
    }
});

cerrarModalBtn.addEventListener('click', cerrarModal);

/*Cerrar al clickar fuera. Decisión: usamos stopPropagation en el contenido para que
un click dentro de la caja no llegue al fondo y la cierre.*/
fondoModal.addEventListener('click', cerrarModal);
contenidoModal.addEventListener('click', (e) => {
    e.stopPropagation();
});

/*Cerrar con Escape. Decisión: escuchamos keydown en document porque el foco puede
estar en cualquier parte de la página.*/
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && serieAbierta !== null) {
        cerrarModal();
    }
});

renderizar();
