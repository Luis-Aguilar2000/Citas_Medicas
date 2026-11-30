
using Generics.Interfaces;
using MediatR;
using RolModel = Domain.Models.Rol;
using PermisosModel = Domain.Models.Permisos;
using RolPermisoModel = Domain.Models.RolPermiso;

namespace Core.feature.RolPermiso.Commands
{
    public class UpdateRolPermisoCommand : IRequest<bool>
    {
        public int IdRolActual { get; set; }
        public int IdPermisoActual { get; set; }

        public int IdRol { get; set; }
        public int IdPermiso { get; set; }
    }

    public class UpdateRolPermisoCommandHandler
        : IRequestHandler<UpdateRolPermisoCommand, bool>
    {
        private readonly IGenericRepository<RolPermisoModel> _repository;
        private readonly IGenericRepository<RolModel> _rolRepository;
        private readonly IGenericRepository<PermisosModel> _permisoRepository;

        public UpdateRolPermisoCommandHandler(
            IGenericRepository<RolPermisoModel> repository,
            IGenericRepository<RolModel> rolRepository,
            IGenericRepository<PermisosModel> permisoRepository)
        {
            _repository = repository;
            _rolRepository = rolRepository;
            _permisoRepository = permisoRepository;
        }

        public async Task<bool> Handle(
            UpdateRolPermisoCommand request,
            CancellationToken cancellationToken)
        {
            if (request.IdRolActual <= 0 ||
                request.IdPermisoActual <= 0 ||
                request.IdRol <= 0 ||
                request.IdPermiso <= 0)
            {
                throw new ArgumentException(
                    "Los datos de la relación no son válidos.");
            }

            var entity = await _repository.GetOneByAsync(
                x => x.IdRol == request.IdRolActual &&
                     x.IdPermiso == request.IdPermisoActual,
                false,
                cancellationToken);

            if (entity == null)
                return false;

            var rol = await _rolRepository.GetByIdAsync(
                request.IdRol,
                cancellationToken);

            if (rol == null || !rol.Estado)
                throw new ArgumentException(
                    "El rol no existe o está inactivo.");

            var permiso = await _permisoRepository.GetByIdAsync(
                request.IdPermiso,
                cancellationToken);

            if (permiso == null || !permiso.Estado)
                throw new ArgumentException(
                    "El permiso no existe o está inactivo.");

            var duplicado = await _repository.GetOneByAsync(
                x => x.IdRol == request.IdRol &&
                     x.IdPermiso == request.IdPermiso &&
                     (x.IdRol != request.IdRolActual ||
                      x.IdPermiso != request.IdPermisoActual),
                true,
                cancellationToken);

            if (duplicado != null)
                throw new InvalidOperationException(
                    "La nueva relación ya existe.");

            entity.IdRol = request.IdRol;
            entity.IdPermiso = request.IdPermiso;

            await _repository.UpdateAsync(entity);

            return true;
        }
    }
}
