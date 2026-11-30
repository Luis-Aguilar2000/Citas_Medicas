using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class AtencionesConfigType : IEntityTypeConfiguration<Atenciones>
    {
        public void Configure(EntityTypeBuilder<Atenciones> builder)
        {
            builder.HasKey(x => x.AtencionId);

            builder.Property(x => x.TipoAtencion).IsRequired();
            builder.Property(x => x.MotivoConsulta).IsRequired();

            builder.Property(x => x.FechaAtencion).IsRequired();
            builder.Property(x => x.CreadoEn).IsRequired();

            // MedicoId pertenece a IdentidadUsuarios.
        }
    }
}