// 1. CONFIGURACIÓN: Pega aquí la URL de tu Web App de Google
    const URL_APPS_SCRIPT = "https://script.google.com/macros/s/AKfycbztrGSlbhXpv-Fun_8O3WaQ5RRDRcN0tNX1xhZVjTx3Z45acz846KEA4jvWczq9TJaG/exec";

    // 2. LÓGICA DE MENORES (Detección de edad)
    const inputFecha = document.getElementById('fechaNacimiento');
    const seccionMenores = document.getElementById('seccion-menores');
    const inputsTutor = seccionMenores.querySelectorAll('input');

    inputFecha.addEventListener('change', () => {
        const fechaNac = new Date(inputFecha.value);
        const hoy = new Date();
        let edad = hoy.getFullYear() - fechaNac.getFullYear();
        if (hoy.getMonth() < fechaNac.getMonth() || (hoy.getMonth() === fechaNac.getMonth() && hoy.getDate() < fechaNac.getDate())) {
            edad--;
        }

        if (edad < 18 && edad > 0) {
            seccionMenores.classList.remove('hidden');
            inputsTutor.forEach(input => input.required = true);
        } else {
            seccionMenores.classList.add('hidden');
            inputsTutor.forEach(input => {
                input.required = false;
                input.value = ""; // Limpiar si cambia a mayor de edad
            });
        }
    });

    // 3. GESTIÓN DE DROP ZONES (Hacer que los divs funcionen como botones de carga)
    const configurarDropZone = (zoneId, inputId) => {
        const zone = document.getElementById(zoneId);
        const input = document.getElementById(inputId);
        
        zone.addEventListener('click', () => input.click());
        
        input.addEventListener('change', () => {
            if (input.files.length > 0) {
                zone.classList.add('bg-green-50', 'border-green-500');
                zone.querySelector('span').innerText = "✅ " + input.files[0].name.substring(0, 15) + "...";
            }
        });
    };

    configurarDropZone('dropZoneTutorA', 'fotoDniTutorA');
    configurarDropZone('dropZoneTutorB', 'fotoDniTutorB');
    configurarDropZone('dropZoneFoto', 'inputFoto');
    configurarDropZone('dropZoneDniJugadorA', 'inputDniJugadorA');
    configurarDropZone('dropZoneDniJugadorB', 'inputDniJugadorB');

    // 4. PROCESAMIENTO Y ENVÍO
    const toBase64 = file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve({
            base64: reader.result,
            tipo: file.type,
            nombre: file.name
        });
        reader.onerror = error => reject(error);
    });

    document.getElementById('rugbyForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const btn = form.querySelector('button[type="submit"]');
        const originalBtnText = btn.innerText;

        btn.disabled = true;
        btn.innerText = "PROCESANDO ENVÍO...";

        try {
            const formData = new FormData(form);
            const data = {
                archivos: []
            };

            // Mapear campos de texto
            formData.forEach((value, key) => {
                if (!(value instanceof File)) {
                    data[key] = value;
                }
            });

            // Mapear Archivos específicos con etiquetas
            const inputsArchivo = [
                { id: 'inputFoto', etiqueta: 'FOTO_PERFIL' },
                { id: 'inputDniJugadorA', etiqueta: 'DNI_JUGADOR_ANVERSO' },
                { id: 'inputDniJugadorB', etiqueta: 'DNI_JUGADOR_REVERSO' },
                { id: 'fotoDniTutorA', etiqueta: 'DNI_TUTOR_ANVERSO' },
                { id: 'fotoDniTutorB', etiqueta: 'DNI_TUTOR_REVERSO' }
            ];

            for (let item of inputsArchivo) {
                const input = document.getElementById(item.id);
                if (input && input.files[0]) {
                    const fileObj = await toBase64(input.files[0]);
                    fileObj.nombrePersonalizado = `${item.etiqueta}_${data.nombre}_${data.apellido1}`;
                    data.archivos.push(fileObj);
                }
            }

            // Enviar a Google
            await fetch(URL_APPS_SCRIPT, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            // Mostrar éxito
            form.classList.add('hidden');
            document.getElementById('resumenInscripcion').classList.remove('hidden');
            
            // (Opcional) Rellenar datos de éxito
            document.getElementById('res-categoria').innerText = "REGISTRADA";
            document.getElementById('res-precio').innerText = "PENDIENTE REVISIÓN";

        } catch (error) {
            alert("Error al enviar: " + error.message);
            btn.disabled = false;
            btn.innerText = originalBtnText;
        }
    });