using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class HabitosConfigType : IEntityTypeConfiguration<Habitos>
    {
        public void Configure(EntityTypeBuilder<Habitos> builder)
        {
            builder.HasKey(x => x.HabitoId);

            builder.Property(x => x.TipoHabito).IsRequired();

            builder.HasOne<ExpedientesClinicos>()
                .WithMany()
                .HasForeignKey(x => x.ExpedienteId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}