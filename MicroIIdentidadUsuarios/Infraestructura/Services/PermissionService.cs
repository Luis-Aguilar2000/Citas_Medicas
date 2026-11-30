
using Core.Features.Authorization.Interfaces;
using Domain.Models;
using Generics.Interfaces;

namespace Infraestructura.Services
{
    public class PermissionService : IPermissionService
    {
        private readonly IGenericRepository<Usuario> _usuarioRepository;
        private readonly IGenericRepository<RolPermiso> _rolPermisoRepository;
        private readonly IGenericRepository<Permisos> _permisosRepository;

        public PermissionService(
            IGenericRepository<Usuario> usuarioRepository,
            IGenericRepository<RolPermiso> rolPermisoRepository,
            IGenericRepository<Permisos> permisosRepository)
        {
            _usuarioRepository = usuarioRepository;
            _rolPermisoRepository = rolPermisoRepository;
            _permisosRepository = permisosRepository;
        }

        public async Task<bool> TienePermisoAsync(
            int idUsuario,
            string permiso,
            CancellationToken cancellationToken)
        {
            var usuario = await _usuarioRepository.GetByIdAsync(
                idUsuario,
                cancellationToken);

            if (usuario == null || !usuario.Estado)
                return false;

            var relaciones = await _rolPermisoRepository.GetAllAsync(
                cancellationToken);

            var permisosDelRol = relaciones
                .Where(x => x.IdRol == usuario.IdRol)
                .Select(x => x.IdPermiso)
                .ToList();

            if (!permisosDelRol.Any())
                return false;

            var permisos = await _permisosRepository.GetAllAsync(
                cancellationToken);

            return permisos.Any(x =>
                permisosDelRol.Contains(x.IdPermiso) &&
                x.Estado &&
                x.Nombre.Equals(
                    permiso,
                    StringComparison.OrdinalIgnoreCase));
        }
    }
}
