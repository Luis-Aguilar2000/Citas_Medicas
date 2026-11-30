
using Generics.Interfaces;
using MediatR;
using PermisosModel = Domain.Models.Permisos;

namespace Core.feature.Permisos.Commands
{
    public class AddPermisosCommand : IRequest<bool>
    {
        public string Nombre { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public bool Estado { get; set; }
    }

    public class AddPermisosCommandHandler
        : IRequestHandler<AddPermisosCommand, bool>
    {
        private readonly IGenericRepository<PermisosModel> _repository;

        public AddPermisosCommandHandler(
            IGenericRepository<PermisosModel> repository)
        {
            _repository = repository;
        }

        public async Task<bool> Handle(
            AddPermisosCommand request,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Nombre))
                throw new ArgumentException(
                    "El nombre del permiso es obligatorio.");

            var nombre = request.Nombre.Trim();

            var existente = await _repository.GetOneByAsync(
                p => p.Nombre.ToLower() == nombre.ToLower(),
                true,
                cancellationToken);

            if (existente != null)
                throw new InvalidOperationException(
                    "Ya existe un permiso con ese nombre.");

            var entity = new PermisosModel
            {
                Nombre = nombre,
                Descripcion = request.Descripcion?.Trim(),
                Estado = request.Estado
            };

            await _repository.AddAsync(entity);

            return true;
        }
    }
}
