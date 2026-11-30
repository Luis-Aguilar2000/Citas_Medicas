
using Core.feature.Usuario.Commands;
using Core.feature.Usuario.Queries;
using Core.Features.Usuario.DTOs;
using Generics.Models;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Authorize(Roles = "Administrador")]
    [Route("[controller]")]
    [ApiController]
    public class UsuariosController : ControllerBase
    {
        private readonly IMediator _mediator;

        public UsuariosController(IMediator mediator)
        {
            _mediator = mediator;
        }

        // GET - LISTAR USUARIOS
        [HttpGet]
        public async Task<ActionResult<PagedResult<UsuarioDto>>> Get(
            [FromQuery] RequestParametersGets request,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                new GetUsuarioQuery
                {
                    PageNumber = request.PageNumber,
                    PageSize = request.PageSize,
                    Filter = request.Filter
                },
                cancellationToken);

            return Ok(result);
        }

        // GET - USUARIO POR ID
        [HttpGet("{id:int}")]
        public async Task<ActionResult<UsuarioDto>> GetById(
            int id,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                new GetUsuarioByIdQuery
                {
                    IdUsuario = id
                },
                cancellationToken);

            if (result == null)
                return NotFound();

            return Ok(result);
        }

        // POST - REGISTRAR
        [HttpPost]
        public async Task<IActionResult> Post(
            [FromBody] AddUsuarioCommand command,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                command,
                cancellationToken);

            return Ok(result);
        }

        // PUT - ACTUALIZAR
        [HttpPut]
        public async Task<IActionResult> Put(
            [FromBody] UpdateUsuarioCommand command,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                command,
                cancellationToken);

            if (!result)
                return NotFound();

            return Ok(true);
        }

        // DELETE - ELIMINAR
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(
            int id,
            CancellationToken cancellationToken)
        {
            var result = await _mediator.Send(
                new DeleteUsuarioCommand
                {
                    IdUsuario = id
                },
                cancellationToken);

            if (!result)
                return NotFound();

            return Ok(true);
        }
    }
}
