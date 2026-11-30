
using Generics.Interfaces;
using MediatR;
using RolModel = Domain.Models.Rol;

namespace Core.feature.Rol.Commands
{
    public class AddRolCommand : IRequest<bool>
    {
        public string Nombre { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public bool Estado { get; set; }
    }

    public class AddRolCommandHandler
        : IRequestHandler<AddRolCommand, bool>
    {
        private readonly IGenericRepository<RolModel> _repository;

        public AddRolCommandHandler(
            IGenericRepository<RolModel> repository)
        {
            _repository = repository;
        }

        public async Task<bool> Handle(
            AddRolCommand request,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Nombre))
                throw new ArgumentException(
                    "El nombre del rol es obligatorio.");

            var nombre = request.Nombre.Trim();

            var existente = await _repository.GetOneByAsync(
                r => r.Nombre.ToLower() == nombre.ToLower(),
                true,
                cancellationToken);

            if (existente != null)
                throw new InvalidOperationException(
                    "Ya existe un rol con ese nombre.");

            var rol = new RolModel
            {
                Nombre = nombre,
                Descripcion = request.Descripcion?.Trim(),
                Estado = request.Estado,
                FechaRegistro = DateTime.Now
            };

            await _repository.AddAsync(
                rol,
                cancellationToken);

            return true;
        }
    }
}
