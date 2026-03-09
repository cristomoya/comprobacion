// Se ejecuta cuando el documento está completamente cargado
document.addEventListener('DOMContentLoaded', () => {
    // Obtiene las opciones almacenadas en sessionStorage
    const opciones = JSON.parse(sessionStorage.getItem('opciones'));
    const listaOpciones = document.getElementById('listaOpciones');

    // Verifica si hay opciones seleccionadas
    if (opciones && opciones.length > 0) {
        opciones.forEach(opcion => {
            // Crear un elemento <li> para cada opción seleccionada
            const li = document.createElement('li');
            li.textContent = opcion;
            listaOpciones.appendChild(li);

            // Mostrar el bloque correspondiente a la opción seleccionada
            const bloqueId = `bloque${opcion.replace(/\s+/g, '')}`;
            const bloque = document.getElementById(bloqueId);

            console.log('Buscando bloque con ID:', bloqueId);
            if (bloque) {
                bloque.classList.remove('ocultar');
                bloque.classList.add('mostrar');
            }
        });
    } else {
        listaOpciones.innerHTML = '<li>No se han seleccionado opciones.</li>';
    }

    // Mostrar el avance inicial en la página
    const paginaActual = window.location.pathname.split('/').pop();
    const indicePaginaActual = paginas.indexOf(paginaActual);

    if (indicePaginaActual >= 0) {
        const avisoAvance = `Paso ${indicePaginaActual + 1} de ${paginas.length}`;
        const avisoElemento = document.getElementById('avisoAvance');
        avisoElemento.textContent = avisoAvance;

        // Actualiza la barra de progreso
        actualizarProgreso(indicePaginaActual + 1, paginas.length);
    }
});

// Arreglo con las rutas de las páginas en el orden de navegación
const paginas = [
    { nombre: 'objeto.html', numero: 1 },
    { nombre: '2_mixtos.html', numero: 2 },
    { nombre: '3_duracion.html', numero: 3 },
    { nombre: '4_datos_economicos.html', numero: 4 },
    { nombre: '5_precio.html', numero: 5 },
    { nombre: '6_procedimiento.html', numero: 6 },
    { nombre: '7_solvencia.html', numero: 7 },
    { nombre: '8_criterios_adjudicacion.html', numero: 8 },
    { nombre: '9_mesa.html', numero: 9 },
    { nombre: '10_bajas_temerarias.html', numero: 10 },
    { nombre: '11_garantias.html', numero: 11 },
    { nombre: '12_sociales_medio.html', numero: 12 },
    { nombre: '13_derechos_obligaciones.html', numero: 13 },
    { nombre: '14_subcontratacion.html', numero: 14 },
    { nombre: '15_cesion.html', numero: 15 },
    { nombre: '16_Recepcion.html', numero: 16 },
    { nombre: '17_resolucion.html', numero: 17 },
    { nombre: '18_concesion.html', numero: 18 },
    { nombre: '19_industrial.html', numero: 19 },
    { nombre: '20_proteccion_datos.html', numero: 20 },
    { nombre: '21_prtr.html', numero: 21 },
    { nombre: '22_informe.html', numero: 22}
];

//guardar respuestas
function guardarRespuestas() {
    const inputs = document.querySelectorAll('input, select, textarea');
    const respuestas = JSON.parse(sessionStorage.getItem('respuestas')) || {};

    inputs.forEach(input => {
        if (input.type === 'checkbox' || input.type === 'radio') {
            respuestas[input.name] = input.checked;
        } else {
            respuestas[input.name] = input.value;
        }
    });

    sessionStorage.setItem('respuestas', JSON.stringify(respuestas));
}


// Función para avanzar a la siguiente página en la secuencia
function avanzar() {
    guardarRespuestas(); // Guarda las respuestas actuales

    const paginaActual = window.location.pathname.split('/').pop();
    const indicePaginaActual = paginas.findIndex(pagina => pagina.nombre === paginaActual);

    if (indicePaginaActual >= 0 && indicePaginaActual < paginas.length - 1) {
        const siguientePagina = paginas[indicePaginaActual + 1].nombre;
        window.location.href = siguientePagina;
    } else {
        window.location.href = "informe.html"; // Página final del PDF
    }
}


// Función para actualizar la barra de progreso
function actualizarProgreso(pasoActual, totalPasos) {
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');

    // Calcula el porcentaje de avance
    const porcentaje = (pasoActual / totalPasos) * 100;

    // Actualiza el ancho de la barra y el texto
    progressBar.style.width = `${porcentaje}%`;
    progressBar.textContent = `${Math.round(porcentaje)}%`;

    // Actualiza el texto del avance
    progressText.textContent = `Paso ${pasoActual} de ${totalPasos}`;
}

// Mostrar u ocultar un elemento en función de si un checkbox está marcado o no
function mostrarOcultar(opcion, idElemento) {
    const checkboxes = document.getElementsByName(opcion);
    const seccionesMostrar = document.querySelectorAll("#" + idElemento);

    seccionesMostrar.forEach(seccionMostrar => {
        const mostrar = Array.from(checkboxes).some(checkbox => checkbox.checked);
        seccionMostrar.style.display = mostrar ? "block" : "none";
    });
}

// Muestra el progreso inicial al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    const paginaActual = window.location.pathname.split('/').pop();
    const indicePaginaActual = paginas.findIndex(pagina => pagina.nombre === paginaActual);
    if (indicePaginaActual >= 0) {
        actualizarProgreso(indicePaginaActual + 1, paginas.length);
    }
});

//imprimir PDF
document.addEventListener('DOMContentLoaded', () => {
    const respuestas = JSON.parse(sessionStorage.getItem('respuestas')) || {};
    const contenedor = document.getElementById('resumen');

    // Mostrar todas las respuestas
    for (const [pregunta, respuesta] of Object.entries(respuestas)) {
        const p = document.createElement('p');
        p.innerHTML = `<strong>${pregunta}:</strong> ${respuesta}`;
        contenedor.appendChild(p);
    }

    // Generar PDF
    document.getElementById('btnPDF').addEventListener('click', () => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        let y = 10;
        doc.setFontSize(12);
        doc.text("Informe del formulario", 10, y);
        y += 10;

        for (const [pregunta, respuesta] of Object.entries(respuestas)) {
            const texto = `${pregunta}: ${respuesta}`;
            const lineas = doc.splitTextToSize(texto, 180);
            doc.text(lineas, 10, y);
            y += lineas.length * 8;
            if (y > 270) {
                doc.addPage();
                y = 10;
            }
        }

        doc.save("informe_formulario.pdf");
    });
});
