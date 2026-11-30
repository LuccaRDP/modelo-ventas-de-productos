# Guía para instalarlo en Windows

## 1. Crear la base de datos

Abrí **cmd** (no PowerShell) y entrá a la carpeta del proyecto:

```
cd /d "C:\Users\lucca\OneDrive\Desktop\NEXUS\SISTEMAS MODELOS\modelo-ventas-de-productos"
```

Cargá el archivo de la base (te va a pedir la contraseña de MySQL). Tu MySQL usa el puerto **3307**:

```
mysql -u root -p -P 3307 < servidor\db\esquema.sql
```

Si dice que `mysql` no se reconoce, abrí `esquema.sql` en MySQL Workbench y ejecutalo con el rayo ⚡.

> Ojo: este archivo borra la base `tienda_bari` y la crea de nuevo. Usalo solo la primera vez o para volver a los datos de ejemplo.

## 2. Configurar el servidor

```
cd servidor
copy .env.example .env
notepad .env
```

En el Bloc de notas cambiá estas líneas y guardá:

```
DB_PUERTO=3307
DB_CLAVE=tu_contraseña_de_mysql
```

Instalá las dependencias y arrancá:

```
npm install
npm run dev
```

Tiene que decir `Servidor listo en http://localhost:3000`. **Dejá esa ventana abierta.**

## 3. Arrancar la tienda

Abrí **otra** ventana de cmd:

```
cd /d "C:\Users\lucca\OneDrive\Desktop\NEXUS\SISTEMAS MODELOS\modelo-ventas-de-productos\cliente"
npm install
npm run dev
```

Abrí http://localhost:5173 en el navegador.
Panel del vendedor: http://localhost:5173/panel → usuario `admin`, contraseña `omega123`.

Para arrancar las dos cosas juntas las próximas veces, hacé doble clic en `iniciar.bat`.

## 4. Subirlo a GitHub con GitHub Desktop

1. **File → Add local repository** y elegí la carpeta `modelo-ventas-de-productos`.
2. Si dice que no es un repositorio, tocá **create a repository** (dejá el nombre como está) y **Create repository**.
3. A la izquierda vas a ver los archivos. Fijate que **no** aparezcan `node_modules` ni `.env` (el archivo `.gitignore` los deja afuera a propósito: el `.env` tiene tu contraseña).
4. Abajo a la izquierda escribí el resumen: `Primera versión del modelo de ventas` y tocá **Commit to main**.
5. Arriba tocá **Publish repository**. Destildá *Keep this code private* si querés que se vea en tu portfolio.

## Si algo falla

| Mensaje | Qué hacer |
|---|---|
| `No se puede conectar a MySQL` | MySQL está apagado o el puerto está mal: revisá `DB_PUERTO=3307` en `.env` |
| `MySQL rechazó el usuario o la contraseña` | Revisá `DB_CLAVE` en `.env` |
| `No existe la base de datos` | Hacé el paso 1 |
| `No hay conexión con el servidor` (en la página) | La ventana del servidor está cerrada: `npm run dev` en `servidor` |
| `El sistema no puede encontrar la ruta` | Estás en otra carpeta: revisá con `dir` dónde estás |
