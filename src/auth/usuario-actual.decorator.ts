import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface UsuarioJwtPayload {
  sub: number;
  email: string;
  rol: string;
}

export const UsuarioActual = createParamDecorator(
  (data: keyof UsuarioJwtPayload | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const usuario = request.usuario as UsuarioJwtPayload | undefined;

    if (!usuario) {
      return undefined;
    }

    return data ? usuario[data] : usuario;
  },
);