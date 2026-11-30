
using Core.Features.Usuario.DTOs;
using Generics.Interfaces;
using MediatR;
using UsuarioModel = Domain.Models.Usuario;

namespace Core.feature.Usuario.Queries
{
    public class GetUsuarioByIdQuery : IRequest<UsuarioDto?>
    {
        public int IdUsuario { get; set; }
    }

    public class GetUsuarioByIdQueryHandler
        : IRequestHandler<GetUsuarioByIdQuery, UsuarioDto?>
    {
        private readonly IGenericRepository<UsuarioModel> _repository;

        public GetUsuarioByIdQueryHandler(
            IGenericRepository<UsuarioModel> repository)
        {
            _repository = repository;
        }

        public async Task<UsuarioDto?> Handle(
            GetUsuarioByIdQuery request,
            CancellationToken cancellationToken)
        {
            if (request.IdUsuario <= 0)
                return null;

            var usuario = await _repository.GetByIdAsync(
                request.IdUsuario,
                cancellationToken);

            if (usuario == null)
                return null;

            return new UsuarioDto
            {
                IdUsuario = usuario.IdUsuario,
                Nombres = usuario.Nombres,
                Apellidos = usuario.Apellidos,
                Correo = usuario.Correo,
                IdRol = usuario.IdRol,
                Estado = usuario.Estado,
                FechaRegistro = usuario.FechaRegistro
            };
        }
    }
}
