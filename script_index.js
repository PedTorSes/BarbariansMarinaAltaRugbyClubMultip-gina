
        // Lógica para el menú móvil
        const btnMenu = document.getElementById('btn-menu-movil');
        const menuMovil = document.getElementById('menu-movil');

        btnMenu.addEventListener('click', () => {
            // Alterna la clase 'hidden' para mostrar/ocultar el menú
            menuMovil.classList.toggle('hidden');
        });

        // Opcional: Cierra el menú al hacer clic en un enlace (muy útil en móviles)
        const enlacesMovil = menuMovil.querySelectorAll('a');
        enlacesMovil.forEach(enlace => {
            enlace.addEventListener('click', () => {
                menuMovil.classList.add('hidden');
            });
        });
