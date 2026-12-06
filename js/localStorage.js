/*Favoritos. Decisión: usamos localStorage con JSON.parse para cargar los favoritos
guardados, y si no hay nada empezamos con un array vacío.*/
let favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];

function guardarFavoritos() {
    localStorage.setItem('favoritos', JSON.stringify(favoritos));
}

/*Decisión: usamos un some porque solo queremos saber si la serie está o no en favoritos.*/
function esFavorita(id) {
    return favoritos.some(serie => serie.id === id);
}

/*Decisión: si la serie ya es favorita la quitamos con un filter, si no la añadimos
con el spread, y luego guardamos.*/
function cambiarFavorito(serie) {
    if (esFavorita(serie.id)) {
        favoritos = favoritos.filter(fav => fav.id !== serie.id);
    } else {
        favoritos = [...favoritos, serie];
    }
    guardarFavoritos();
}

/*Modo claro u oscuro. Decisión: usamos toggle para poner o quitar la clase modoClaro
al body cada vez que se clicka el botón.*/
const botonModo = document.querySelector('.botonTema');

botonModo.addEventListener('click', () => {
    document.body.classList.toggle('modoClaro');
});
