
using Generics.Interfaces;
using MediatR;
using RolModel = Domain.Models.Rol;
using PermisosModel = Domain.Models.Permisos;
using RolPermisoModel = Domain.Models.RolPermiso;

namespace Core.feature.RolPermiso.Commands
{
    public class AddRolPermisoCommand : IRequest<bool>
    {
        public int IdRol { get; set; }
        public int IdPermiso { get; set; }
    }

    public class AddRolPermisoCommandHandler
        : IRequestHandler<AddRolPermisoCommand, bool>
    {
        private readonly IGenericRepository<RolPermisoModel> _repository;
        private readonly IGenericRepository<RolModel> _rolRepository;
        private readonly IGenericRepository<PermisosModel> _permisoRepository;

        public AddRolPermisoCommandHandler(
            IGenericRepository<RolPermisoModel> repository,
            IGenericRepository<RolModel> rolRepository,
            IGenericRepository<PermisosModel> permisoRepository)
        {
            _repository = repository;
            _rolRepository = rolRepository;
            _permisoRepository = permisoRepository;
        }

        public async Task<bool> Handle(
            AddRolPermisoCommand request,
            CancellationToken cancellationToken)
        {
            if (request.IdRol <= 0 || request.IdPermiso <= 0)
                throw new ArgumentException(
                    "Seleccione un rol y un permiso válidos.");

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

            var existente = await _repository.GetOneByAsync(
                x => x.IdRol == request.IdRol &&
                     x.IdPermiso == request.IdPermiso,
                true,
                cancellationToken);

            if (existente != null)
                throw new InvalidOperationException(
                    "Este permiso ya está asignado al rol.");

            var entity = new RolPermisoModel
            {
                IdRol = request.IdRol,
                IdPermiso = request.IdPermiso
            };

            await _repository.AddAsync(entity);

            return true;
        }
    }
}
