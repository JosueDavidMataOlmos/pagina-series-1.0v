const cargando = document.querySelector('.cargando');
const mensajeError = document.querySelector('.mensajeError');

/*Llamada a la API. Decisión: usamos async/await con fetch para pedir las series, si
falla mostramos el mensaje de error y en el finally quitamos la rueda de carga.*/
async function llamadaApi() {
    try {

        const respuesta = await fetch('https://api.tvmaze.com/shows?page=0');

        if (!respuesta.ok) {
            throw new Error();
        }

        series = await respuesta.json();


        
        cargarGeneros();
        renderizar();

        

    } catch (error) {
        
        mensajeError.textContent = 'ERROR. No pudimos cargar las series.';
        mensajeError.classList.remove('d-none');
        console.log(error);

    } finally {
        
        cargando.classList.add('d-none');
    }
}

llamadaApi();
