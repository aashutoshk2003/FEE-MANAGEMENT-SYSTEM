import { Injectable, ConflictException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { UserRepository } from '../users/user.repository';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { Role } from '../common/enums/role.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<{ success: boolean; message: string; role: string }> {
    const { name, email, password, confirmPassword, role = Role.STUDENT } = registerDto;

    if (password !== confirmPassword) {
      throw new BadRequestException({
        success: false,
        message: 'Passwords do not match',
      });
    }

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictException({
        success: false,
        message: 'Email already exists',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.userRepository.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    await this.userRepository.save(user);

    return {
      success: true,
      message: 'User registered successfully',
      role: user.role,
    };
  }

  async login(loginDto: LoginDto): Promise<{ success: boolean; message: string; data?: { accessToken: string; user: { id: string; name: string; email: string; role: string } } }> {
    const { email, password } = loginDto;

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const payload = { email: user.email, role: user.role };
    const accessToken = await this.jwtService.signAsync(payload);

    const sanitizedUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    return {
      success: true,
      message: 'Login successful',
      data: {
        accessToken,
        user: sanitizedUser,
      },
    };
  }
}
