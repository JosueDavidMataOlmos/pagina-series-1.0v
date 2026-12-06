/*Pantalla de favoritos. Decisión: no llamamos a la API, usamos el array favoritos
de localStorage.js que ya viene cargado.*/

const listaFavoritos = document.querySelector('.listaFavoritos');
const cantidadFav = document.querySelector('.cantidadFav');
const mediaFav = document.querySelector('.mediaFav');
const mensajeVacio = document.querySelector('.noFav');

/*Renderizar favoritos. Decisión: usamos un forEach para crear una tarjeta por cada
serie favorita y si no hay ninguna mostramos el mensaje de vacío.*/
function renderizarFavoritos() {

    listaFavoritos.innerHTML = '';

    if (favoritos.length === 0) {
        mensajeVacio.classList.remove('d-none');
    } else {
        mensajeVacio.classList.add('d-none');
    }

    favoritos.forEach((serieFav) => {
        const tarjeta = document.createElement('li');
        tarjeta.classList.add('col-12', 'col-sm-6', 'col-md-4', 'col-lg-3');
        tarjeta.innerHTML = `
            <article class="tarjeta card h-100" data-id="${serieFav.id}">
                <img src="${serieFav.image.medium}" class="card-img-top" alt="Póster de ${serieFav.name}">
                <span class="nota"> ${serieFav.rating.average ?? 'Sin nota'}</span>
                <div class="card-body d-flex flex-column gap-2">
                    <h3 class="h6 card-title">${serieFav.name}</h3>
                    <p class="mb-0">${serieFav.genres.map(genero => `<span class="badge etiqueta">${genero}</span>`).join(' ')}</p>
                    <button class="botonQuitar btn btn-sm btn-outline-danger mt-auto">Quitar de favoritos</button>
                </div>
            </article>
        `;
        listaFavoritos.appendChild(tarjeta);
    });

    cantidadFav.textContent = favoritos.length;

    /*Puntuación media. Decisión: usamos un filter para quedarnos solo con las series que
    tienen nota y luego un reduce para sumar todas las notas y sacar la media.*/
    const conNota = favoritos.filter(serie => serie.rating.average !== null);
    const suma = conNota.reduce((acumulador, serie) => acumulador + serie.rating.average, 0);
    const media = conNota.length === 0 ? 0 : suma / conNota.length;

    mediaFav.textContent = media.toFixed(1);
}

/*Quitar favorita. Decisión: ponemos un solo escuchador en la lista y usamos closest
para saber si se clickó el botón y de qué tarjeta es, luego con find sacamos la serie.*/
listaFavoritos.addEventListener('click', (e) => {
    const boton = e.target.closest('.botonQuitar');
    if (boton === null) return;

    const id = Number(boton.closest('.tarjeta').dataset.id);
    const serie = favoritos.find(serie => serie.id === id);

    cambiarFavorito(serie);
    renderizarFavoritos();
});

renderizarFavoritos();
