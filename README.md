# Check Sitemap Tool

Herramienta de línea de comandos para verificar si un listado de URLs (desde un CSV) existe en un Sitemap XML remoto.

Soporta:
- **Sitemap Index**: Detecta automáticamente sub-sitemaps y los recorre recursivamente.
- **Sitemap Directo**: Si la URL es un listado directo de URLs (urlset), lo procesa directamente.
- **Envío de Resultados por Email**: Envía el CSV resultante a una o varias direcciones.

## Requisitos

- **Node.js**: v14 o superior.
- **NPM**: Incluido con Node.js.

## Configuración (.env)

Debes crear un archivo `.env` en la raíz del proyecto para configurar el envío de correos, usando tus credenciales de Gmail (o adaptador compatible).

```env
PORT=3000
MAILER_SERVICE=gmail
MAILER_EMAIL=tu_email@gmail.com
MAILER_SECRET_KEY=tu_contraseña_de_aplicacion
MAILER_SUBJECT=Resultados de la verificación de URLs
MAILER_BODY=<p>Se han verificado las URLs y se adjuntan los resultados.</p>
PROD=false
```

> **Nota para Gmail**: Si tienes activada la verificación en dos pasos, debes generar una [Contraseña de Aplicación](https://myaccount.google.com/apppasswords) y usarla en `MAILER_SECRET_KEY`.

## Instalación

1. Clona el repositorio o descarga los archivos.
2. Abre una terminal en la carpeta del proyecto.
3. Instala las dependencias:

```bash
npm install
```

## Uso

1. Ejecuta el script:

```bash
npm start
```

2. Sigue las instrucciones interactivas en la consola:
    - **URL del sitemap**: La URL completa del sitemap index o sitemap a comprobar (ej. `https://example.com/sitemap.xml`). El programa detectará automáticamente si contiene sub-sitemaps.
    - **Path del fichero CSV**: Ruta relativa o absoluta al archivo CSV con las URLs (ej. `./urls.csv`).
    - **Nombre del fichero resultante**: Ruta dónde se guardará el resultado (ej. `./result.csv`).
    - **Emails para enviar el resultado**: Lista de correos electrónicos separados por comas (ej. `test@test.com, jefe@empresa.com`).

## Formato del CSV de Entrada

El archivo CSV debe tener al menos una columna llamada `url`.

Ejemplo `urls.csv`:
```csv
url
https://example.com/pagina-1
https://example.com/pagina-2
```

## Formato del CSV de Salida

El programa generará un CSV con las siguientes columnas:
- `url`: La URL original.
- `exists_in_sitemap`: `YES` si fue encontrada, `NO` en caso contrario.
- `sitemap_found_in`: URL del sitemap específico donde se encontró.
