
using UsuarioModel = Domain.Models.Usuario;
using RolModel = Domain.Models.Rol;

namespace Core.Features.Auth.Interfaces
{
    public interface IJwtService
    {
        string GenerarToken(
            UsuarioModel usuario,
            RolModel rol,
            DateTime expiracion);
    }
}
