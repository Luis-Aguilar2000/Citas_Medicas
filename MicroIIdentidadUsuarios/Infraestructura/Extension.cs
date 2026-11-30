using Core.Features.Auth.Interfaces;
using Core.Features.Authorization.Interfaces;
using Infraestructura.Services;
using Microsoft.Extensions.DependencyInjection;

namespace Infraestructura
{
    public static class Extension
    {
        public static IServiceCollection AddInfraestructura(
            this IServiceCollection services)
        {
            services.AddScoped<IJwtService, JwtService>();

            services.AddScoped<IPasswordService, PasswordService>();

            services.AddScoped<IPermissionService, PermissionService>();

            return services;
        }
    }
}
