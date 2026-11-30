
using Generics.Interfaces;
using MediatR;
using PermisosModel = Domain.Models.Permisos;

namespace Core.feature.Permisos.Commands
{
    public class UpdatePermisosCommand : IRequest<bool>
    {
        public int IdPermiso { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public bool Estado { get; set; }
    }

    public class UpdatePermisosCommandHandler
        : IRequestHandler<UpdatePermisosCommand, bool>
    {
        private readonly IGenericRepository<PermisosModel> _repository;

        public UpdatePermisosCommandHandler(
            IGenericRepository<PermisosModel> repository)
        {
            _repository = repository;
        }

        public async Task<bool> Handle(
            UpdatePermisosCommand request,
            CancellationToken cancellationToken)
        {
            if (request.IdPermiso <= 0)
                throw new ArgumentException("El permiso no es válido.");

            if (string.IsNullOrWhiteSpace(request.Nombre))
                throw new ArgumentException(
                    "El nombre del permiso es obligatorio.");

            var entity = await _repository.GetByIdAsync(
                request.IdPermiso,
                cancellationToken);

            if (entity == null)
                return false;

            var nombre = request.Nombre.Trim();

            var existente = await _repository.GetOneByAsync(
                p => p.Nombre.ToLower() == nombre.ToLower()
                     && p.IdPermiso != request.IdPermiso,
                true,
                cancellationToken);

            if (existente != null)
                throw new InvalidOperationException(
                    "Ya existe otro permiso con ese nombre.");

            entity.Nombre = nombre;
            entity.Descripcion = request.Descripcion?.Trim();
            entity.Estado = request.Estado;

            await _repository.UpdateAsync(entity);

            return true;
        }
    }
}
