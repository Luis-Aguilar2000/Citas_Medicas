
using Core.Features.Auth.DTOs;
using Core.Features.Auth.Interfaces;
using Generics.Interfaces;
using MediatR;
using Microsoft.Extensions.Configuration;
using UsuarioModel = Domain.Models.Usuario;
using RolModel = Domain.Models.Rol;

namespace Core.Features.Auth.Commands.Login
{
    public class LoginCommandHandler
        : IRequestHandler<LoginCommand, LoginResponseDto>
    {
        private readonly IGenericRepository<UsuarioModel> _usuarioRepository;
        private readonly IGenericRepository<RolModel> _rolRepository;
        private readonly IJwtService _jwtService;
        private readonly IPasswordService _passwordService;
        private readonly IConfiguration _configuration;

        public LoginCommandHandler(
            IGenericRepository<UsuarioModel> usuarioRepository,
            IGenericRepository<RolModel> rolRepository,
            IJwtService jwtService,
            IPasswordService passwordService,
            IConfiguration configuration)
        {
            _usuarioRepository = usuarioRepository;
            _rolRepository = rolRepository;
            _jwtService = jwtService;
            _passwordService = passwordService;
            _configuration = configuration;
        }

        public async Task<LoginResponseDto> Handle(
            LoginCommand command,
            CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(command.Correo) ||
                string.IsNullOrWhiteSpace(command.Password))
            {
                throw new UnauthorizedAccessException(
                    "Correo o contraseña incorrectos.");
            }

            var correo = command.Correo.Trim();

            var usuario = await _usuarioRepository.GetOneByAsync(
                x => x.Correo == correo,
                true,
                cancellationToken);

            if (usuario == null)
            {
                throw new UnauthorizedAccessException(
                    "Correo o contraseña incorrectos.");
            }

            if (!usuario.Estado)
            {
                throw new UnauthorizedAccessException(
                    "El usuario se encuentra inactivo.");
            }

            var passwordValido = _passwordService.VerifyPassword(
                command.Password,
                usuario.PasswordHash);

            if (!passwordValido)
            {
                throw new UnauthorizedAccessException(
                    "Correo o contraseña incorrectos.");
            }

            var rol = await _rolRepository.GetOneByAsync(
                x => x.IdRol == usuario.IdRol,
                true,
                cancellationToken);

            if (rol == null || !rol.Estado)
            {
                throw new UnauthorizedAccessException(
                    "El rol del usuario no está disponible.");
            }

            var minutosExpiracion =
                _configuration.GetValue<int>("Jwt:ExpirationMinutes");

            if (minutosExpiracion <= 0)
            {
                throw new InvalidOperationException(
                    "La expiración del JWT no está configurada correctamente.");
            }

            var expiracion = DateTime.UtcNow.AddMinutes(
                minutosExpiracion);

            var token = _jwtService.GenerarToken(
                usuario,
                rol,
                expiracion);

            return new LoginResponseDto
            {
                Token = token,
                Expiracion = expiracion,
                Usuario = new UsuarioLoginDto
                {
                    IdUsuario = usuario.IdUsuario,
                    Nombres = usuario.Nombres,
                    Apellidos = usuario.Apellidos,
                    Correo = usuario.Correo,
                    Rol = rol.Nombre
                }
            };
        }
    }
}
