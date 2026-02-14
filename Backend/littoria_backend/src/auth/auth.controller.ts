import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
    constructor (
        private readonly authService : AuthService
    ) {}

    @Post('signIn')
    signIn(@Body() user: any){
        return this.authService.signIn(user);
    }
}
