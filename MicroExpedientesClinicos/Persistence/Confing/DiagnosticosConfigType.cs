using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class DiagnosticosConfigType : IEntityTypeConfiguration<Diagnosticos>
    {
        public void Configure(EntityTypeBuilder<Diagnosticos> builder)
        {
            builder.HasKey(x => x.DiagnosticoId);

            builder.Property(x => x.Codigo).IsRequired();
            builder.Property(x => x.Nombre).IsRequired();
        }
    }
}