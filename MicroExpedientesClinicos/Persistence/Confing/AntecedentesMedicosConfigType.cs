using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class AntecedentesMedicosConfigType : IEntityTypeConfiguration<AntecedentesMedicos>
    {
        public void Configure(EntityTypeBuilder<AntecedentesMedicos> builder)
        {
            builder.HasKey(x => x.AntecedenteMedicoId);

            builder.Property(x => x.TipoAntecedente).IsRequired();
            builder.Property(x => x.Descripcion).IsRequired();
            builder.Property(x => x.Estado).IsRequired();

            builder.HasOne<ExpedientesClinicos>()
                .WithMany()
                .HasForeignKey(x => x.ExpedienteId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}