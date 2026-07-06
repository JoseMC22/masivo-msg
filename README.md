# Masivo MSG

## Levantar el backend

Desde la carpeta del backend:

```bash
cd d:\Masivo_MSG\packages\backend
npm install
npm run dev
```

El backend queda disponible en:

```text
http://localhost:3001
```

### Matar proceso en el puerto 3001 (si queda colgado)

```powershell
$proc = netstat -ano | Select-String ":3001 " | Select-String "LISTENING"; if ($proc) { $parts = $proc -split '\s+'; $procId = $parts[-1]; Stop-Process -Id $procId -Force }
```

## Levantar el frontend

Desde la carpeta del frontend:

```bash
cd d:\Masivo_MSG\packages\frontend
npm install
npm run dev
```

El frontend queda disponible en:

```text
http://localhost:3000
```

### Matar proceso en el puerto 3000 (si queda colgado)

```powershell
$proc = netstat -ano | Select-String ":3000 " | Select-String "LISTENING"; if ($proc) { $parts = $proc -split '\s+'; $procId = $parts[-1]; Stop-Process -Id $procId -Force }
```

## Alternativa con workspaces

Si quieres ejecutar desde la raíz del repositorio y tu proyecto usa workspaces:

```bash
npm --workspace packages/backend run dev
npm --workspace packages/frontend run dev
```
