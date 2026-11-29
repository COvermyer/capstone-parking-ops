/**
 * Author: Caleb Overmyer
 * Filename: auth.service.ts
 * Created: 07/10/2026
 * Last Updated: 07/10/2026
 */
// import bcrypt from 'bcrypt';
import * as userCredentialService from '../users/user-credentials/user-credential.service';
import * as userService from '../users/users/user.service'
import * as jwtService from "../../services/jwt.service";
import { AuthenticatedUser } from './authenticated-user';
import * as passwordService from '../../services/password.service'
import { AppError } from '../../common/errors/app.error';
import { HTTP_STATUS } from '../../common/errors/error-codes';

export const login = async (username: string, password: string) => {
    const credential = (await userCredentialService.getUserCredentialByUsername(username))[0];
    if (!credential)
        throw new AppError("Invalid username or password", HTTP_STATUS.UNAUTHORIZED);

    // verify password
    const validPassword = await passwordService.verifyPassword(password, credential.password_hash);
    if (!validPassword)
        throw new AppError("Invalid username or password", HTTP_STATUS.UNAUTHORIZED);

    const user = (await userService.getUserByUsername(username));
    const authenticatedUser: AuthenticatedUser = {
        user_id: credential.user_id,
        company_id: user.company_id,
        username: credential.username,
        first_name: user.first_name,
        last_name: user.last_name,
        roles: user.roles,
        email: user.email
    }
    
    // generate JWT token with a JwtPayload
    const token = jwtService.generateToken({
        user_id: authenticatedUser.user_id
    });

    return({ 
        token,
        user: authenticatedUser
    });
}