// Lista de páginas del formulario
import { paginas } from './data.js';

// Guardar respuestas de la página actual en localStorage
export function guardarRespuestasPagina(nombrePagina, datos) {
    try {
        const todas = JSON.parse(localStorage.getItem('formRespuestas')) || {};
        todas[nombrePagina] = datos;
        localStorage.setItem('formRespuestas', JSON.stringify(todas));
    } catch (error) {
        console.error("Error al guardar las respuestas de la página:", error);
    }
}

// Verificar si es la última página
function esUltimaPagina(nombrePagina) {
    return paginas[paginas.length - 1].nombre === nombrePagina;
}

// Función para ir a la siguiente página
function irSiguientePagina(nombrePagina) {
    const idx = paginas.findIndex(p => p.nombre === nombrePagina);
    if (idx >= 0 && idx < paginas.length - 1) {
        window.location.href = paginas[idx + 1].nombre;
    }
}

// Generar PDF con todas las respuestas
function generarPDF() {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        let y = 20;

        doc.setFontSize(16);
        doc.text("Informe Completo del Formulario", 20, y);
        y += 10;

        const todas = JSON.parse(localStorage.getItem('formRespuestas')) || {};

        for (const pagina of paginas) {
            const nombrePagina = pagina.nombre;
            const respuestas = todas[nombrePagina];
            if (!respuestas) continue;

            doc.setFontSize(14);
            doc.text(`Página ${pagina.numero}: ${nombrePagina}`, 20, y);
            y += 8;
            doc.setFontSize(12);

            for (const campo in respuestas) {
                if (respuestas.hasOwnProperty(campo)) {
                    let texto = `${campo}: ${respuestas[campo]}`;
                    if (texto === 'campo: undefined') {
                        texto = `${campo}: `;
                    }
                    const lineHeight = 6;
                    const maxWidth = 170;

                    // Ajustar texto largo y saltos de página
                    const splitText = doc.splitTextToSize(texto, maxWidth);
                    for (const line of splitText) {
                        if (y > 280) {
                            doc.addPage();
                            y = 20;
                        }
                        doc.text(line, 25, y);
                        y += lineHeight;
                    }
                }
            }
            y += 8; // espacio entre páginas
        }

        doc.save("Informe_Completo.pdf");
        localStorage.removeItem('formRespuestas'); // opcional: limpiar
    } catch (error) {
        console.error("Error al generar el PDF:", error);
        alert("Ocurrió un error al generar el PDF. Por favor, inténtalo de nuevo.");
    }
}

