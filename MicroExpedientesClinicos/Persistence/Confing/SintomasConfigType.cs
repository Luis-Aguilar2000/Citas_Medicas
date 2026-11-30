using Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Persistence.Confing
{
    public class SintomasConfigType : IEntityTypeConfiguration<Sintomas>
    {
        public void Configure(EntityTypeBuilder<Sintomas> builder)
        {
            builder.HasKey(x => x.SintomaId);

            builder.Property(x => x.Nombre).IsRequired();
        }
    }
}