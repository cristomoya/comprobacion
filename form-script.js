document.getElementById('miFormulario').addEventListener('submit', (event) => {
    event.preventDefault(); // Evitar el envío del formulario

    const opcionesSeleccionadas = Array.from(document.querySelectorAll('input[name="opcion"]:checked'))
        .map(checkbox => checkbox.value);

    sessionStorage.setItem('opciones', JSON.stringify(opcionesSeleccionadas));

    // Redirigir a la página de recuperación
    window.location.href = 'objeto.html';
});
