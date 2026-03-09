import { guardarRespuestasPagina } from './formStorage.js';

document.getElementById('miFormulario').addEventListener('submit', function(e){
    e.preventDefault();
    const nombrePagina = window.location.pathname.split("/").pop(); // nombre actual

    // Obtener los valores del formulario
    const formData = Object.fromEntries(new FormData(this).entries());

    // Guardar en localStorage
    guardarRespuestasPagina(nombrePagina, formData);

    // Siguiente página o generar PDF si es la última
    if (esUltimaPagina(nombrePagina)) {
        generarPDF();
    } else {
        irSiguientePagina(nombrePagina);
    }
});