using Core.Features.Usuario.DTOs;
using Generics.Helpers;
using Generics.Interfaces;
using Generics.Models;
using MediatR;
using UsuarioModel = Domain.Models.Usuario;

namespace Core.feature.Usuario.Queries
{
    public class GetUsuarioQuery
        : RequestParametersGets,
          IRequest<PagedResult<UsuarioDto>>
    {
    }

    public class GetUsuarioQueryHandler
        : IRequestHandler<GetUsuarioQuery, PagedResult<UsuarioDto>>
    {
        private readonly IGenericRepository<UsuarioModel> _repository;

        public GetUsuarioQueryHandler(
            IGenericRepository<UsuarioModel> repository)
        {
            _repository = repository;
        }

        public async Task<PagedResult<UsuarioDto>> Handle(
            GetUsuarioQuery request,
            CancellationToken cancellationToken)
        {
            var filter = !string.IsNullOrWhiteSpace(request.Filter)
                ? Filter.FromStringExpression<UsuarioModel>(
                    request.Filter)
                : null;

            var resultado = await _repository.GetPagedAsync(
                pageNumber: request.PageNumber,
                pageSize: request.PageSize,
                filter: filter,
                cancellationToken: cancellationToken
            );

            return new PagedResult<UsuarioDto>
            {
                Data = resultado.Data.Select(u => new UsuarioDto
                {
                    IdUsuario = u.IdUsuario,
                    Nombres = u.Nombres,
                    Apellidos = u.Apellidos,
                    Correo = u.Correo,
                    IdRol = u.IdRol,
                    Estado = u.Estado,
                    FechaRegistro = u.FechaRegistro
                }).ToList(),

                TotalRecords = resultado.TotalRecords,
                TotalPages = resultado.TotalPages,
                CurrentPage = resultado.CurrentPage,
                PageSize = resultado.PageSize
            };
        }
    }
}
