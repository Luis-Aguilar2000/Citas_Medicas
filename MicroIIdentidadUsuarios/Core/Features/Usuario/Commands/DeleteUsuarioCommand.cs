
using Generics.Interfaces;
using MediatR;
using UsuarioModel = Domain.Models.Usuario;

namespace Core.feature.Usuario.Commands
{
    public class DeleteUsuarioCommand : IRequest<bool>
    {
        public int IdUsuario { get; set; }
    }

    public class DeleteUsuarioCommandHandler
        : IRequestHandler<DeleteUsuarioCommand, bool>
    {
        private readonly IGenericRepository<UsuarioModel> _repository;

        public DeleteUsuarioCommandHandler(
            IGenericRepository<UsuarioModel> repository)
        {
            _repository = repository;
        }

        public async Task<bool> Handle(
            DeleteUsuarioCommand request,
            CancellationToken cancellationToken)
        {
            if (request.IdUsuario <= 0)
                throw new ArgumentException("El usuario no es válido.");

            var usuario = await _repository.GetByIdAsync(
                request.IdUsuario,
                cancellationToken);

            if (usuario == null)
                return false;

            if (!usuario.Estado)
                return true;

            usuario.Estado = false;

            await _repository.UpdateAsync(usuario);

            return true;
        }
    }
}
