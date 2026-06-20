Especificación de la pantalla de Login - GestionLab
Objetivo

Diseñar una pantalla de login moderna para GestionLab, manteniendo la identidad visual de la Universidad Nacional de Hurlingham y una estética relacionada con laboratorios de biología y química.

La interfaz debe conservar la misma apariencia tanto en escritorio como en dispositivos móviles mediante un diseño responsive.

Estructura General

La pantalla se divide en dos zonas principales:

Imagen del laboratorio ubicada a la izquierda.
Sección del login ubicada a la derecha.

La imagen debe difuminarse gradualmente hacia la derecha para permitir una correcta lectura del formulario.

Diseño Desktop
Distribución
Sección izquierda (40%)

Contiene una imagen relacionada con laboratorios.

Elementos visibles:

Microscopio.
Tubos de ensayo.
Material de laboratorio.
Reactivos.
Elementos científicos.

La imagen debe desvanecerse progresivamente hacia la derecha mediante un gradiente blanco.

Sección derecha (60%)

Contiene:

Logo oficial de la Universidad Nacional de Hurlingham.
Título principal.
Subtítulo.
Tarjeta del formulario de login.
Mensaje institucional inferior.
Encabezado
Logo

Debe mostrarse por encima del título principal.

Imagen:

unahur-logo.png
Título
GestionLab

Color principal:

#00843D

Tipografía:

Inter
Roboto
Poppins

Peso:

font-weight: 700;
Subtítulo
Gestión de Laboratorios de Docencia

Color:

#4B5563
Tarjeta del Login

La tarjeta debe tener apariencia flotante.

Estilos
background: rgba(255,255,255,.92);
backdrop-filter: blur(10px);

border-radius: 20px;

box-shadow:
0 10px 40px rgba(0,0,0,.08);

padding: 40px;
Campos del formulario
Email

Placeholder:

Email

Icono:

Usuario.
Contraseña

Placeholder:

Contraseña

Iconos:

Candado.
Mostrar/Ocultar contraseña.
Opciones adicionales

Checkbox:

Recordarme

Enlace:

¿Olvidaste tu contraseña?
Botón principal

Texto:

Ingresar

Color:

background: #00843D;

Hover:

background: #006A31;

Radio:

border-radius: 12px;

Altura aproximada:

56px
Mensaje inferior

Texto:

Organizamos recursos, potenciamos la ciencia y la enseñanza

Acompañado por un ícono de laboratorio.

Fondo

La imagen del laboratorio ocupa toda la pantalla.

Debe utilizarse un gradiente para producir una transición suave.

Ejemplo:

background:
linear-gradient(
90deg,
rgba(255,255,255,0) 0%,
rgba(255,255,255,.25) 35%,
rgba(255,255,255,.85) 55%,
rgba(255,255,255,1) 70%
),
url("/images/laboratorio-login.jpg");

background-size: cover;
background-position: center;
Responsive
Desktop

Resolución:

1200px en adelante

Distribución:

Imagen | Login
Laptop

Resolución:

992px - 1199px

La distribución se mantiene.

Se reducen:

Tamaños de fuente.
Ancho de la tarjeta.
Tablet

Resolución:

768px - 991px

La imagen continúa visible.

Distribución:

Imagen 35% | Formulario 65%
Mobile

Resolución:

Menor a 768px

La imagen pasa a ser el fondo completo.

Se agrega una capa blanca semitransparente.

El contenido queda centrado vertical y horizontalmente.

Distribución:

Logo UNAHUR

GestionLab

Gestión de Laboratorios de Docencia

Card Login

Organizamos recursos, potenciamos la ciencia y la enseñanza
Paleta de colores
Verde institucional
#00843D
Azul institucional
#00A7E1
Gris oscuro
#3E4651
Fondo
#F7F9FB
Componentes React
LoginPage
│
├── BackgroundLab
│
├── LoginContent
│
│     ├── UnahurLogo
│     ├── LoginHeader
│     │
│     ├── LoginCard
│     │     ├── EmailField
│     │     ├── PasswordField
│     │     ├── RememberMe
│     │     └── LoginButton
│     │
│     └── FooterMessage
Estructura recomendada
src
│
├── assets
│     ├── unahur-logo.png
│     └── laboratorio-login.jpg
│
├── pages
│     └── LoginPage.jsx
│
├── components
│     ├── LoginHeader.jsx
│     ├── LoginCard.jsx
│     ├── LoginFooter.jsx
│     └── BackgroundLab.jsx
│
├── styles
│     ├── login.css
│     └── loginResponsive.css
│
└── App.jsx
Requisitos
Mantener la identidad visual de la UNAHUR.
Utilizar colores institucionales.
Mantener la imagen del laboratorio con transición difuminada.
Diseño limpio y moderno.
Apariencia consistente entre desktop, tablet y dispositivos móviles.
Mantener una experiencia visual similar a la maqueta de referencia.