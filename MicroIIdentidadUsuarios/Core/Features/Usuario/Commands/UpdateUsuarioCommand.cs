
using Core.Features.Auth.Interfaces;
using Generics.Interfaces;
using MediatR;
using UsuarioModel = Domain.Models.Usuario;
using RolModel = Domain.Models.Rol;

namespace Core.feature.Usuario.Commands
{
    public class UpdateUsuarioCommand : IRequest<bool>
    {
        public int IdUsuario { get; set; }
        public string Nombres { get; set; } = string.Empty;
        public string Apellidos { get; set; } = string.Empty;
        public string Correo { get; set; } = string.Empty;

        // Opcional: vacío significa conservar la contraseña actual.
        public string? Password { get; set; }

        public int IdRol { get; set; }
        public bool Estado { get; set; }
    }

    public class UpdateUsuarioCommandHandler
        : IRequestHandler<UpdateUsuarioCommand, bool>
    {
        private readonly IGenericRepository<UsuarioModel> _repository;
        private readonly IGenericRepository<RolModel> _rolRepository;
        private readonly IPasswordService _passwordService;

        public UpdateUsuarioCommandHandler(
            IGenericRepository<UsuarioModel> repository,
            IGenericRepository<RolModel> rolRepository,
            IPasswordService passwordService)
        {
            _repository = repository;
            _rolRepository = rolRepository;
            _passwordService = passwordService;
        }

        public async Task<bool> Handle(
            UpdateUsuarioCommand request,
            CancellationToken cancellationToken)
        {
            if (request.IdUsuario <= 0)
                throw new ArgumentException("Usuario no válido.");

            if (string.IsNullOrWhiteSpace(request.Nombres))
                throw new ArgumentException("El nombre es obligatorio.");

            if (string.IsNullOrWhiteSpace(request.Apellidos))
                throw new ArgumentException("El apellido es obligatorio.");

            if (string.IsNullOrWhiteSpace(request.Correo))
                throw new ArgumentException("El correo es obligatorio.");

            var usuario = await _repository.GetByIdAsync(
                request.IdUsuario,
                cancellationToken);

            if (usuario == null)
                return false;

            var correo = request.Correo.Trim();

            var correoExistente = await _repository.GetOneByAsync(
                u =>
                    u.Correo.ToLower() == correo.ToLower() &&
                    u.IdUsuario != request.IdUsuario,
                true,
                cancellationToken);

            if (correoExistente != null)
                throw new InvalidOperationException(
                    "El correo ya está registrado por otro usuario.");

            var rol = await _rolRepository.GetByIdAsync(
                request.IdRol,
                cancellationToken);

            if (rol == null)
                throw new ArgumentException(
                    "El rol seleccionado no existe.");

            if (!rol.Estado)
                throw new ArgumentException(
                    "El rol seleccionado se encuentra inactivo.");

            usuario.Nombres = request.Nombres.Trim();
            usuario.Apellidos = request.Apellidos.Trim();
            usuario.Correo = correo;
            usuario.IdRol = request.IdRol;
            usuario.Estado = request.Estado;

            // Solo cambiar contraseña cuando se proporciona una nueva.
            if (!string.IsNullOrWhiteSpace(request.Password))
            {
                usuario.PasswordHash =
                    _passwordService.HashPassword(request.Password);
            }

            await _repository.UpdateAsync(
                usuario,
                cancellationToken);

            return true;
        }
    }
}
