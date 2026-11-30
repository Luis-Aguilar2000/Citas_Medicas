using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class SignosVitalesConfigType : IEntityTypeConfiguration<SignosVitales>
    {
        public void Configure(EntityTypeBuilder<SignosVitales> builder)
        {
            builder.HasKey(x => x.SignosVitalesId);

            builder.Property(x => x.Temperatura).HasPrecision(5, 2);
            builder.Property(x => x.SaturacionOxigeno).HasPrecision(5, 2);
            builder.Property(x => x.Peso).HasPrecision(6, 2);
            builder.Property(x => x.Talla).HasPrecision(5, 2);
            builder.Property(x => x.Imc).HasPrecision(5, 2);

            builder.Property(x => x.FechaRegistro).IsRequired();

            builder.HasOne<Atenciones>()
                .WithMany()
                .HasForeignKey(x => x.AtencionId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}