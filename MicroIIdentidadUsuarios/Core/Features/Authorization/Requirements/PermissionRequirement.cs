
using Microsoft.AspNetCore.Authorization;

namespace Core.Features.Authorization.Requirements
{
    public class PermissionRequirement : IAuthorizationRequirement
    {
        public string Permiso { get; }

        public PermissionRequirement(string permiso)
        {
            Permiso = permiso;
        }
    }
}
