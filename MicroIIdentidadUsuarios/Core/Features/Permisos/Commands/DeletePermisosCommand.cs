
using Generics.Interfaces;
using MediatR;
using PermisosModel = Domain.Models.Permisos;

namespace Core.feature.Permisos.Commands
{
    public class DeletePermisosCommand : IRequest<bool>
    {
        public int IdPermiso { get; set; }
    }

    public class DeletePermisosCommandHandler
        : IRequestHandler<DeletePermisosCommand, bool>
    {
        private readonly IGenericRepository<PermisosModel> _repository;

        public DeletePermisosCommandHandler(
            IGenericRepository<PermisosModel> repository)
        {
            _repository = repository;
        }

        public async Task<bool> Handle(
            DeletePermisosCommand request,
            CancellationToken cancellationToken)
        {
            if (request.IdPermiso <= 0)
                throw new ArgumentException("El permiso no es válido.");

            var entity = await _repository.GetByIdAsync(
                request.IdPermiso,
                cancellationToken);

            if (entity == null)
                return false;

            if (!entity.Estado)
                return true;

            entity.Estado = false;

            await _repository.UpdateAsync(entity);

            return true;
        }
    }
}
