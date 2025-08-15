import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import config from '../../config';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'file:./test.db',
    },
  },
});

export interface TestUser {
  id: string;
  email: string;
  name: string | null;
  groupId: string | null;
  accessToken: string;
}

export class AuthTestHelper {
  static async createTestUser(
    email: string = 'test@example.com',
    password: string = 'password123',
    name?: string
  ): Promise<TestUser> {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || 'Test User',
      },
    });

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email } as Record<string, unknown>,
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn } as jwt.SignOptions
    );

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      groupId: user.groupId,
      accessToken,
    };
  }

  static async createTestGroup(name: string = 'Test Group') {
    return await prisma.group.create({
      data: { name },
    });
  }

  static async createUserWithGroup(
    email: string = 'user@example.com',
    groupName: string = 'Test Group'
  ): Promise<{ user: TestUser; group: any }> {
    const group = await this.createTestGroup(groupName);
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: 'Test User',
        groupId: group.id,
      },
    });

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email } as Record<string, unknown>,
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn } as jwt.SignOptions
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        groupId: user.groupId,
        accessToken,
      },
      group,
    };
  }

  static getAuthHeaders(accessToken: string) {
    return {
      Authorization: `Bearer ${accessToken}`,
    };
  }
}

// Export a convenience instance
export const authHelper = AuthTestHelper;
