   // --- BLOQUE 2: TIENDA
    // 1. CONFIGURACIÓN: Pega aquí la URL que te dio Google Apps Script
        const URL_TIENDA_GOOGLE = "https://script.google.com/macros/s/AKfycbyn7juEUczKTPb9wIStooT4KEYpv7Vchq7QxhinB5Je_Nh1loKgARLEMXJ9Uagkspm7SQ/exec";

        // 2. ACTUALIZACIÓN AUTOMÁTICA DEL TOTAL
        document.addEventListener('input', function(e) {
            // Si el usuario cambia una cantidad, recalculamos
            if (e.target.classList.contains('prod-cantidad')) {
                actualizarCarrito();
            }
        });

        function actualizarCarrito() {
            const productos = document.querySelectorAll('.product-card');
            const resumenDiv = document.getElementById('resumenCompra');
            const totalSpan = document.getElementById('totalVenta');
            
            let htmlResumen = "";
            let totalAcumulado = 0;

            productos.forEach(card => {
                const nombre = card.querySelector('.prod-nombre').innerText;
                const precio = parseFloat(card.querySelector('.prod-precio').dataset.valor);
                const cantidad = parseInt(card.querySelector('.prod-cantidad').value) || 0;
                const talla = card.querySelector('.prod-talla').value;

                if (cantidad > 0) {
                    const subtotal = precio * cantidad;
                    totalAcumulado += subtotal;
                    
                    // Añadimos línea al resumen visual
                    htmlResumen += `
                        <div class="flex justify-between items-center border-b border-gray-100 py-1 text-sm">
                            <span><span class="font-bold text-azul">${cantidad}x</span> ${nombre} (${talla})</span>
                            <span class="font-bold text-azul">${subtotal.toFixed(2)}€</span>
                        </div>`;
                }
            });

            // Si está vacío, ponemos el mensaje de ayuda
            resumenDiv.innerHTML = htmlResumen || '<p class="text-gray-400 italic text-center py-2">Selecciona productos arriba</p>';
            totalSpan.innerText = totalAcumulado.toFixed(2) + " €";
        }

        // 3. ENVÍO DE DATOS A GOOGLE SHEETS
        async function enviarPedidoTienda() {
            const nombre = document.getElementById('nombreCliente').value;
            const telefono = document.getElementById('telCliente').value;
            const total = document.getElementById('totalVenta').innerText;
            
            // Creamos la lista de productos para el Excel
            const lineasPedido = [];
            document.querySelectorAll('.product-card').forEach(card => {
                const cant = parseInt(card.querySelector('.prod-cantidad').value) || 0;
                if (cant > 0) {
                    const nom = card.querySelector('.prod-nombre').innerText;
                    const tal = card.querySelector('.prod-talla').value;
                    lineasPedido.push(`${cant}x ${nom} (${tal})`);
                }
            });

            // Validaciones básicas
            if (!nombre || !telefono) {
                alert("⚠️ Por favor, introduce tu nombre y teléfono.");
                return;
            }
            if (lineasPedido.length === 0) {
                alert("⚠️ No has seleccionado ningún producto.");
                return;
            }

            // Objeto con los datos exactos para las columnas del Excel
            const datosFinales = {
                fecha: new Date().toLocaleString(),
                cliente: nombre,
                telefono: telefono,
                pedido: lineasPedido.join(" | "),
                total: total
            };

            // Bloqueamos el botón para evitar múltiples envíos
            const btn = event.target;
            btn.disabled = true;
            btn.innerText = "ENVIANDO...";

            try {
                await fetch(URL_TIENDA_GOOGLE, {
                    method: 'POST',
                    mode: 'no-cors', // Para evitar errores de dominios diferentes
                    cache: 'no-cache',
                    body: JSON.stringify(datosFinales)
                });

                // Éxito
                alert("¡Pedido enviado correctamente! Nos pondremos en contacto contigo.");
                location.reload(); // Limpiamos todo

            } catch (error) {
                console.error("Error:", error);
                alert("Hubo un problema al enviar. Inténtalo de nuevo.");
                btn.disabled = false;
                btn.innerText = "RESERVAR Y PAGAR";
            }
        }