using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class AntecedentesFamiliaresConfigType : IEntityTypeConfiguration<AntecedentesFamiliares>
    {
        public void Configure(EntityTypeBuilder<AntecedentesFamiliares> builder)
        {
            builder.HasKey(x => x.AntecedenteFamiliarId);

            builder.Property(x => x.Parentesco).IsRequired();
            builder.Property(x => x.Enfermedad).IsRequired();

            builder.HasOne<ExpedientesClinicos>()
                .WithMany()
                .HasForeignKey(x => x.ExpedienteId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}