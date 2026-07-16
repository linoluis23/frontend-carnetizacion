// src/routes/AppRouter.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '../pages/auth/LoginPage';
import { RecuperarPasswordPage } from '../pages/auth/RecuperarPasswordPage';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { DashboardHome } from '../pages/dashboard/DashboardHome';
import { UsuariosPage } from '../pages/dashboard/usuarios/UsuariosPage';
import { RolesPage } from "../pages/dashboard/roles/RolesPage";
//import { ComunidadesPage } from "../pages/dashboard/comunidades/ComunidadesPage";
import { UsuariosRolesPage } from "../pages/dashboard/usuarios-roles/UsuariosRolesPage";
//import { ComunidadesPage } from "../pages/dashboard/comunidades/ComunidadesPage";
//import { ComunidadesPageNuevo as ComunidadesPage } from "../pages/dashboard/comunidades/ComunidadesPageNuevo";
import { TestCacheBuster } from "../pages/dashboard/TestCacheBuster";
import { ComunidadesPage } from "../pages/dashboard/comunidades-v2/ComunidadesPage";
import { PersonasPage } from "../pages/dashboard/personas/PersonasPage";
import { AutoridadesPage } from '../pages/dashboard/autoridades-v2/AutoridadesPage';



//import { RolesPage } from '../pages/dashboard/RolesPage';
//import { ComunidadesPage } from '../pages/dashboard/ComunidadesPage';
import { ProtectedRoute } from './ProtectedRoute';
//import { UsuariosRolesPage } from '../pages/dashboard/UsuariosRolesPage';

import { ProgramacionesPage } from '../pages/dashboard/programaciones/ProgramacionesPage';
import { PerfilAutoridadPage } from '../pages/dashboard/PerfilAutoridad/PerfilAutoridadPage';
import { SolicitudesPage } from '../pages/dashboard/solicitudes/SolicitudesPage';
import { PermisosPage } from '../pages/dashboard/permisos/PermisosPage';


export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/recuperar-password" element={<RecuperarPasswordPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="usuarios" element={<UsuariosPage />} />
          <Route path="roles" element={<RolesPage />} />
          <Route path="comunidades" element={<ComunidadesPage />} />
          <Route path="usuarios-roles" element={<UsuariosRolesPage />} />
          <Route path="personas" element={<PersonasPage />} />
          <Route path="autoridades" element={<AutoridadesPage />} />
          <Route path="programaciones" element={<ProgramacionesPage />} />
          <Route path="solicitudes" element={<SolicitudesPage />} />
          <Route path="permisos" element={<PermisosPage />} />

        </Route>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard/test-cache" element={<TestCacheBuster />} />
          <Route path="/mi-certificado" element={<PerfilAutoridadPage />} />

      </Routes>
    </BrowserRouter>
  );
}