# Testing Guide - Frontend

## 📋 Tests Implementados

**Total: 46 tests unitarios** ✅

- **AuthService** (8 tests): Login, logout, autenticación, roles
- **ClockingService** (7 tests): Fichajes, resumen diario, validaciones
- **AbsenceService** (7 tests): Ausencias, aprobación/rechazo, validaciones
- **LoginComponent** (9 tests): Formulario, validación, navegación
- **Componentes** (15 tests): Dashboard, listas, creación

---

## 🚀 Ejecutar Tests

```bash
# Ejecutar todos los tests
npm test

# Ejecutar una sola vez (sin watch)
npm test -- --no-watch

# Ver cobertura
npm run test:coverage
```

---

## 📊 Cobertura

Los tests cubren:
- ✅ Servicios principales (Auth, Clocking, Absence)
- ✅ Componentes clave (Login, Dashboard, listas)
- ✅ Casos de éxito y error (401, 409, 422)
- ✅ Validaciones de formularios y roles

---

## 🐛 Solución de Problemas

**Error: "No provider for HttpClient"**
→ Importar `HttpClientTestingModule` en el test

**Tests fallan aleatoriamente**
→ Verificar que `localStorage.clear()` esté en `afterEach`
