// ============================================
// CONFIGURACIÓN Y CONSTANTES
// ============================================

const CONFIG = {
    STORAGE_KEY: 'pliego-data',
    CURRENT_PAGE_KEY: 'current-page',
    PAGES: [
        { nombre: 'index.html', numero: 0, titulo: 'Inicio' },
        { nombre: 'objeto.html', numero: 1, titulo: 'Objeto del contrato' },
        { nombre: 'mixtos.html', numero: 2, titulo: 'Contratos mixtos' },
        { nombre: 'duracion.html', numero: 3, titulo: 'Duración' },
        { nombre: 'datos-economicos.html', numero: 4, titulo: 'Datos económicos' },
        { nombre: 'precio.html', numero: 5, titulo: 'Precio' },
        { nombre: '6_procedimiento.html', numero: 6, titulo: 'Procedimiento' },
        { nombre: '7_solvencia.html', numero: 7, titulo: 'Solvencia' },
        { nombre: '8_criterios_adjudicacion.html', numero: 8, titulo: 'Criterios de adjudicación' },
        { nombre: '9_mesa.html', numero: 9, titulo: 'Mesa de contratación' },
        { nombre: '10_bajas_temerarias.html', numero: 10, titulo: 'Bajas temerarias' },
        { nombre: '11_garantias.html', numero: 11, titulo: 'Garantías' },
        { nombre: '12_sociales_medio.html', numero: 12, titulo: 'Aspectos sociales y ambientales' },
        { nombre: '13_derechos_obligaciones.html', numero: 13, titulo: 'Derechos y obligaciones' },
        { nombre: '14_subcontratacion.html', numero: 14, titulo: 'Subcontratación' },
        { nombre: '15_cesion.html', numero: 15, titulo: 'Cesión' },
        { nombre: '16_Recepcion.html', numero: 16, titulo: 'Recepción' },
        { nombre: '17_resolucion.html', numero: 17, titulo: 'Resolución' },
        { nombre: '18_concesion.html', numero: 18, titulo: 'Concesión' },
        { nombre: '19_industrial.html', numero: 19, titulo: 'Propiedad industrial' },
        { nombre: '20_proteccion_datos.html', numero: 20, titulo: 'Protección de datos' },
        { nombre: '21_prtr.html', numero: 21, titulo: 'PRTR' }
    ]
};

// ============================================
// GESTOR DE ESTADO
// ============================================

class FormStateManager {
    constructor() {
        this.saveTimeout = null;
        this.saveDelay = 500; // ms
    }

    // Obtener todos los datos guardados
    getAllData() {
        try {
            const data = localStorage.getItem(CONFIG.STORAGE_KEY);
            return data ? JSON.parse(data) : {};
        } catch (error) {
            console.error('Error al leer datos:', error);
            return {};
        }
    }

    // Guardar datos de una página específica
    savePage(pageName, data) {
        try {
            const allData = this.getAllData();
            allData[pageName] = {
                data: data,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(allData));
            this.showSaveStatus('Guardado automáticamente', 'success');
            return true;
        } catch (error) {
            console.error('Error al guardar:', error);
            this.showSaveStatus('Error al guardar', 'error');
            return false;
        }
    }

    // Obtener datos de una página específica
    getPageData(pageName) {
        const allData = this.getAllData();
        return allData[pageName]?.data || {};
    }

    // Guardar con debounce
    saveDebounced(pageName, data) {
        clearTimeout(this.saveTimeout);
        this.showSaveStatus('Guardando...', 'saving');
        
        this.saveTimeout = setTimeout(() => {
            this.savePage(pageName, data);
        }, this.saveDelay);
    }

    // Mostrar estado de guardado
    showSaveStatus(message, type) {
        const statusEl = document.getElementById('save-status');
        if (!statusEl) return;

        const icons = {
            saving: '⏳',
            success: '✓',
            error: '✗'
        };

        const colors = {
            saving: '#fbbf24',
            success: '#10b981',
            error: '#ef4444'
        };

        statusEl.textContent = `${icons[type]} ${message}`;
        statusEl.style.color = colors[type];
        statusEl.style.opacity = '1';

        if (type === 'success') {
            setTimeout(() => {
                statusEl.style.opacity = '0';
            }, 2000);
        }
    }

    // Exportar todos los datos
    exportData() {
        const allData = this.getAllData();
        const blob = new Blob([JSON.stringify(allData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pliego-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    // Importar datos
    importData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(data));
                    resolve(data);
                } catch (error) {
                    reject(error);
                }
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    // Limpiar todos los datos
    clearAll() {
        if (confirm('¿Está seguro de que desea borrar todos los datos guardados?')) {
            localStorage.removeItem(CONFIG.STORAGE_KEY);
            localStorage.removeItem(CONFIG.CURRENT_PAGE_KEY);
            this.showSaveStatus('Datos borrados', 'success');
            return true;
        }
        return false;
    }
}

// ============================================
// GESTOR DE NAVEGACIÓN
// ============================================

class NavigationManager {
    constructor() {
        this.currentPageName = this.getCurrentPageName();
        this.currentPageIndex = this.getCurrentPageIndex();
    }

    getCurrentPageName() {
        return window.location.pathname.split('/').pop() || 'index.html';
    }

    getCurrentPageIndex() {
        const page = CONFIG.PAGES.find(p => p.nombre === this.currentPageName);
        return page ? page.numero : 0;
    }

    getCurrentPage() {
        return CONFIG.PAGES[this.currentPageIndex];
    }

    canNavigateNext() {
        return this.currentPageIndex < CONFIG.PAGES.length - 1;
    }

    canNavigatePrevious() {
        return this.currentPageIndex > 0;
    }

    navigateNext() {
        if (this.canNavigateNext()) {
            const nextPage = CONFIG.PAGES[this.currentPageIndex + 1];
            localStorage.setItem(CONFIG.CURRENT_PAGE_KEY, nextPage.nombre);
            window.location.href = nextPage.nombre;
        }
    }

    navigatePrevious() {
        if (this.canNavigatePrevious()) {
            const prevPage = CONFIG.PAGES[this.currentPageIndex - 1];
            localStorage.setItem(CONFIG.CURRENT_PAGE_KEY, prevPage.nombre);
            window.location.href = prevPage.nombre;
        }
    }

    navigateToPage(pageIndex) {
        if (pageIndex >= 0 && pageIndex < CONFIG.PAGES.length) {
            const page = CONFIG.PAGES[pageIndex];
            localStorage.setItem(CONFIG.CURRENT_PAGE_KEY, page.nombre);
            window.location.href = page.nombre;
        }
    }

    updateProgressBar() {
        const progressBar = document.getElementById('progress-bar');
        const progressText = document.getElementById('progress-text');
        
        if (!progressBar || !progressText) return;

        const totalPages = CONFIG.PAGES.length;
        const currentPage = this.currentPageIndex + 1;
        const percentage = Math.round((currentPage / totalPages) * 100);

        progressBar.style.width = `${percentage}%`;
        progressBar.textContent = `${percentage}%`;
        progressBar.setAttribute('aria-valuenow', percentage);
        
        progressText.textContent = `Paso ${currentPage} de ${totalPages}`;
    }
}

// ============================================
// GESTOR DE FORMULARIOS
// ============================================

class FormManager {
    constructor(formElement, stateManager, navigationManager) {
        this.form = formElement;
        this.stateManager = stateManager;
        this.navigationManager = navigationManager;
        this.pageName = navigationManager.getCurrentPageName();
        
        this.init();
    }

    init() {
        this.loadFormData();
        this.attachEventListeners();
    }

    // Cargar datos guardados en el formulario
    loadFormData() {
        const savedData = this.stateManager.getPageData(this.pageName);
        
        for (const [name, value] of Object.entries(savedData)) {
            const inputs = this.form.querySelectorAll(`[name="${name}"]`);
            
            inputs.forEach(input => {
                if (input.type === 'checkbox' || input.type === 'radio') {
                    input.checked = input.value === value || value === 'on';
                } else {
                    input.value = value;
                }
            });
        }
    }

    // Obtener datos actuales del formulario
    getFormData() {
        const formData = new FormData(this.form);
        const data = {};
        
        // Obtener todos los campos
        for (const [name, value] of formData.entries()) {
            if (data[name]) {
                // Si ya existe, convertir a array
                if (Array.isArray(data[name])) {
                    data[name].push(value);
                } else {
                    data[name] = [data[name], value];
                }
            } else {
                data[name] = value;
            }
        }

        // Añadir checkboxes no marcados
        const checkboxes = this.form.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(cb => {
            if (!cb.checked && cb.name) {
                data[cb.name] = 'off';
            }
        });

        return data;
    }

    // Guardar datos del formulario
    saveFormData() {
        const data = this.getFormData();
        this.stateManager.saveDebounced(this.pageName, data);
    }

    // Adjuntar event listeners
    attachEventListeners() {
        // Guardado automático en cambios
        const inputs = this.form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('change', () => this.saveFormData());
        });

        // Submit del formulario
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveFormData();
            
            // Esperar a que se guarde antes de navegar
            setTimeout(() => {
                this.navigationManager.navigateNext();
            }, 100);
        });
    }

    // Validar formulario
    validate() {
        const requiredFields = this.form.querySelectorAll('[required]');
        let isValid = true;
        const errors = [];

        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                errors.push(`El campo "${field.name}" es obligatorio`);
                field.classList.add('error');
            } else {
                field.classList.remove('error');
            }
        });

        if (!isValid) {
            alert('Por favor, complete los campos obligatorios:\n' + errors.join('\n'));
        }

        return isValid;
    }
}

// ============================================
// UTILIDADES
// ============================================

class Utils {
    // Mostrar/ocultar elementos basado en condiciones
    static toggleElement(elementId, show) {
        const element = document.getElementById(elementId);
        if (element) {
            element.style.display = show ? 'block' : 'none';
        }
    }

    // Mostrar bloques según opciones seleccionadas
    static showBlocksBasedOnSelection() {
        const stateManager = new FormStateManager();
        const indexData = stateManager.getPageData('index.html');
        
        // Obtener valores seleccionados
        const selectedOptions = [];
        for (const [key, value] of Object.entries(indexData)) {
            if (value === 'on' || (Array.isArray(value) && value.length > 0)) {
                selectedOptions.push(key);
            }
        }

        // Mostrar/ocultar bloques según selección
        const blockMappings = {
            'Servicios': 'bloqueServicios',
            'Obras': 'bloqueObras',
            'Suministro': 'bloqueSuministro',
            'ConcesionServicios': 'bloqueConcesionServicios',
            'ConcesionObras': 'bloqueConcesionObras',
            'Mixto': 'bloqueMixto',
            'Proteccion': 'bloqueProteccion',
            'negociado': 'bloquenegociado',
            'abreviado': 'bloqueabreviado',
            'simplificado': 'bloquesimplificado',
            'lotes': 'bloquelotes',
            'PRTR': 'bloquePRTR'
        };

        for (const [option, blockId] of Object.entries(blockMappings)) {
            const shouldShow = selectedOptions.some(selected => 
                indexData[selected] === option || selected === option
            );
            
            const block = document.getElementById(blockId);
            if (block) {
                if (shouldShow) {
                    block.classList.remove('ocultar');
                    block.classList.add('mostrar');
                } else {
                    block.classList.add('ocultar');
                    block.classList.remove('mostrar');
                }
            }
        }
    }

    // Mostrar lista de opciones seleccionadas
    static displaySelectedOptions() {
        const listaOpciones = document.getElementById('listaOpciones');
        if (!listaOpciones) return;

        const stateManager = new FormStateManager();
        const indexData = stateManager.getPageData('index.html');
        
        listaOpciones.innerHTML = '';
        
        const selectedItems = [];
        for (const [key, value] of Object.entries(indexData)) {
            if (value && value !== 'off') {
                const displayValue = Array.isArray(value) ? value.join(', ') : value;
                selectedItems.push(displayValue);
            }
        }

        if (selectedItems.length > 0) {
            selectedItems.forEach(item => {
                const li = document.createElement('li');
                li.textContent = item;
                listaOpciones.appendChild(li);
            });
        } else {
            listaOpciones.innerHTML = '<li>No se han seleccionado opciones</li>';
        }
    }
}

// ============================================
// GENERADOR DE PDF
// ============================================

class PDFGenerator {
    constructor(stateManager) {
        this.stateManager = stateManager;
    }

    async generate() {
        // Verificar que jsPDF esté disponible
        if (typeof window.jspdf === 'undefined') {
            alert('Error: No se pudo cargar la librería jsPDF');
            return;
        }

        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            const allData = this.stateManager.getAllData();
            
            let yPos = 20;
            const lineHeight = 7;
            const margin = 20;
            const pageHeight = doc.internal.pageSize.height;

            // Título
            doc.setFontSize(18);
            doc.text('Informe de Comprobación de Pliego', margin, yPos);
            yPos += 15;

            doc.setFontSize(10);
            doc.text(`Generado el: ${new Date().toLocaleString('es-ES')}`, margin, yPos);
            yPos += 15;

            // Iterar sobre cada página
            for (const page of CONFIG.PAGES) {
                const pageData = allData[page.nombre];
                if (!pageData || !pageData.data) continue;

                // Verificar espacio en página
                if (yPos > pageHeight - 40) {
                    doc.addPage();
                    yPos = 20;
                }

                // Título de sección
                doc.setFontSize(14);
                doc.setFont(undefined, 'bold');
                doc.text(`${page.numero}. ${page.titulo}`, margin, yPos);
                yPos += 10;

                doc.setFontSize(10);
                doc.setFont(undefined, 'normal');

                // Datos de la sección
                for (const [field, value] of Object.entries(pageData.data)) {
                    if (yPos > pageHeight - 20) {
                        doc.addPage();
                        yPos = 20;
                    }

                    const displayValue = value === 'on' ? '☑ Sí' : 
                                       value === 'off' ? '☐ No' : 
                                       value;
                    
                    const text = `  • ${field}: ${displayValue}`;
                    const splitText = doc.splitTextToSize(text, doc.internal.pageSize.width - 2 * margin);
                    
                    doc.text(splitText, margin, yPos);
                    yPos += splitText.length * lineHeight;
                }

                yPos += 5;
            }

            // Guardar PDF
            const fileName = `Informe_Pliego_${new Date().toISOString().split('T')[0]}.pdf`;
            doc.save(fileName);

            alert('PDF generado correctamente');
        } catch (error) {
            console.error('Error al generar PDF:', error);
            alert('Error al generar el PDF. Por favor, revise la consola para más detalles.');
        }
    }
}

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Crear instancias de gestores
    const stateManager = new FormStateManager();
    const navigationManager = new NavigationManager();
    
    // Actualizar barra de progreso
    navigationManager.updateProgressBar();
    
    // Mostrar opciones seleccionadas y bloques relevantes
    Utils.displaySelectedOptions();
    Utils.showBlocksBasedOnSelection();
    
    // Inicializar formulario si existe
    const form = document.querySelector('form');
    if (form) {
        new FormManager(form, stateManager, navigationManager);
    }

    // Botón siguiente (si no hay formulario)
    const btnSiguiente = document.querySelector('button[onclick*="avanzar"]');
    if (btnSiguiente) {
        btnSiguiente.onclick = (e) => {
            e.preventDefault();
            navigationManager.navigateNext();
        };
    }

    // Botón anterior (si existe)
    const btnAnterior = document.querySelector('button[onclick*="retroceder"]');
    if (btnAnterior) {
        btnAnterior.onclick = (e) => {
            e.preventDefault();
            navigationManager.navigatePrevious();
        };
    }

    // Botón generar PDF (si existe)
    const btnPDF = document.getElementById('btn-generar-pdf');
    if (btnPDF) {
        btnPDF.onclick = () => {
            const pdfGenerator = new PDFGenerator(stateManager);
            pdfGenerator.generate();
        };
    }

    // Exponer funciones globales para compatibilidad con código inline
    window.avanzar = () => navigationManager.navigateNext();
    window.retroceder = () => navigationManager.navigatePrevious();
    window.mostrarOcultar = (groupName, elementId) => {
        const checked = document.querySelector(`input[name="${groupName}"]:checked`);
        Utils.toggleElement(elementId, checked !== null);
    };
    window.exportarDatos = () => stateManager.exportData();
    window.limpiarDatos = () => stateManager.clearAll();
});