import { Body, Controller, HttpCode, Post, Res } from "@nestjs/common";
import type { Response } from "express";
import { AuthService } from "./auth.service";
import { SignInDto } from "./dto/sign-in.dto";
import { clearAuthCookie, setAuthCookie } from "../../core/helper/auth-cookie";
import { successRes } from "../../core/helper/success-response";

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('sign-in')
    @HttpCode(200)
    async signIn(@Body() dto: SignInDto, @Res({ passthrough: true }) res: Response) {
        const { accessToken, permissions } = await this.authService.signIn(dto);
        setAuthCookie(res, accessToken);
        return successRes({ permissions });
    }

    @Post('sign-out')
    @HttpCode(200)
    signOut(@Res({ passthrough: true }) res: Response) {
        clearAuthCookie(res);
        return successRes({ message: 'Signed out successfully' });
    }
}
