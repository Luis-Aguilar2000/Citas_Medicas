
using Generics.Interfaces;
using Generics.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Persistence.Facturacion.Data;

namespace Persistence.Facturacion
{
    public static class Extension
    {
        public static IServiceCollection AddPersistence(
            this IServiceCollection services,
            IConfiguration configuration)
        {
            services.AddDbContext<ApplicationDbContext>(options =>
                options.UseSqlServer(
                    configuration["sql:cx"],
                    sqlOptions =>
                        sqlOptions.MigrationsHistoryTable(
                            "__EFMigrationsHistory_Facturacion",
                            "dbo"
                        )
                )
            );

            services.AddScoped<DbContext>(provider =>
                provider.GetRequiredService<ApplicationDbContext>());

            services.AddScoped(
                typeof(IGenericRepository<>),
                typeof(GenericRepository<>)
            );

            return services;
        }
    }
}
