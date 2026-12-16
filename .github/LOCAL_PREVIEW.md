# Vista previa local de Jekyll

El sitio se genera con Jekyll y se sirve solo en `127.0.0.1`. El lanzador local corrige el tratamiento de `If-Range` de WEBrick 1.9.2, que de otro modo puede responder `304` sin los bytes solicitados durante la reproducción multimedia.

El auxiliar está fuera del repositorio:

`%LOCALAPPDATA%\ZaikeZen\serve-jekyll-range-safe.rb`

No instala dependencias ni modifica los medios. Jekyll genera el sitio en una carpeta temporal fuera del repositorio.

## Iniciar

Desde una terminal PowerShell de VS Code abierta en el repositorio:

```powershell
$repo = (git rev-parse --show-toplevel).Trim()
$ruby = 'C:\Ruby34-x64\bin\ruby.exe'
$helper = Join-Path $env:LOCALAPPDATA 'ZaikeZen\serve-jekyll-range-safe.rb'
$site = Join-Path $env:TEMP 'zaikezen-ct23-review'
& $ruby $helper --source $repo --destination $site --port 4178
```

El lanzador ejecuta `jekyll serve --watch`, por lo que regenera el sitio al guardar cambios. Cuando Jekyll indique que el servidor está en marcha, abre:

<http://127.0.0.1:4178/>

La terminal debe permanecer abierta mientras se usa la vista previa. Jekyll puede avisar que `wdm` no está instalado y que vigilará los cambios mediante sondeo; no es necesario instalarlo para esta vista previa.

## Cerrar

En la terminal del servidor, pulsa `Ctrl+C`. Esto detiene Jekyll y libera el puerto 4178.

## Comprobar HTTP Range

Una respuesta correcta a un rango debe ser `206 Partial Content` y contener `Content-Range`. Para comprobar `If-Range` con el ETag actual:

```powershell
$url = 'http://127.0.0.1:4178/assets/audio/atencion.mp3'
$etag = (curl.exe -sS -I $url | Select-String '^Etag:').Line -replace '^Etag:\s*', ''
curl.exe -sS -D - -H 'Range: bytes=0-0' -H "If-Range: $etag" -o NUL $url
```

Si `If-Range` coincide, la respuesta debe ser `206`; si el validador no coincide, el servidor debe ignorar el rango y devolver `200` con el archivo completo. No debe responder `304` a una solicitud `If-Range`.

El auxiliar solo afecta a la previsualización local. No cambia la configuración, las dependencias ni el contenido publicado en GitHub Pages.
