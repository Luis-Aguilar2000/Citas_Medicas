using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class SolicitudEstudioConfigType : IEntityTypeConfiguration<SolicitudEstudio>
    {
        public void Configure(EntityTypeBuilder<SolicitudEstudio> builder)
        {
            builder.HasKey(x => x.IdSolicitudEstudio);

            builder.Property(x => x.FechaSolicitud)
                .IsRequired();

            builder.Property(x => x.Prioridad)
                .IsRequired();

            builder.Property(x => x.Estado)
                .IsRequired();

            builder.HasMany(x => x.Detalles)
                .WithOne(x => x.SolicitudEstudio)
                .HasForeignKey(x => x.IdSolicitudEstudio)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}