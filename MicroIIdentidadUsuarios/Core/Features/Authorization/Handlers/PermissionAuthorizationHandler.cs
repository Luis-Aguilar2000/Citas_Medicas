
using Core.Features.Authorization.Interfaces;
using Core.Features.Authorization.Requirements;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace Core.Features.Authorization.Handlers
{
    public class PermissionAuthorizationHandler
        : AuthorizationHandler<PermissionRequirement>
    {
        private readonly IPermissionService _permissionService;

        public PermissionAuthorizationHandler(
            IPermissionService permissionService)
        {
            _permissionService = permissionService;
        }

        protected override async Task HandleRequirementAsync(
            AuthorizationHandlerContext context,
            PermissionRequirement requirement)
        {
            var idUsuario = context.User.FindFirst(
                ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(idUsuario, out var usuarioId))
                return;

            var tienePermiso = await _permissionService.TienePermisoAsync(
                usuarioId,
                requirement.Permiso,
                CancellationToken.None);

            if (tienePermiso)
                context.Succeed(requirement);
        }
    }
}
