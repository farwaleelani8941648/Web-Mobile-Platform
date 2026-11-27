import { Hono } from "hono";
import prisma from "../../lib/prisma.js";
import { auth } from "../../lib/auth.js";

const createUser = new Hono();

createUser.post('/', async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });
    const user = session?.user;

    if (!user) {
      return c.json({ error: 'User not authenticated' }, 401);
    }

    if (user.role !== "administrator") {
      return c.json({ error: 'Unauthorized' }, 403);
    }

    const body = await c.req.json();
    const { email, password, name, role } = body;

    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return c.json({ error: 'Invalid email format' }, 400);
    }

    // Validate password length
    if (password.length < 6) {
      return c.json({ error: 'Password must be at least 6 characters' }, 400);
    }

    // Validate name is not empty
    if (!name.trim()) {
      return c.json({ error: 'Name cannot be empty' }, 400);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser && !existingUser.deleted) {
      return c.json({ error: 'User with this email already exists' }, 400);
    }

    // Valid roles - lowercase
    const validRoles = ['player', 'author', 'editor', 'administrator'];
    const userRole = role && validRoles.includes(role) ? role : 'player';

    // Create user via better-auth signup endpoint
    // We'll make an internal request to the auth endpoint
    const signUpRequest = new Request('http://localhost:3000/api/auth/sign-up/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:3000',
      },
      body: JSON.stringify({
        email,
        password,
        name: name.trim(),
        role: userRole,
      }),
    });

    const signUpResponse = await auth.handler(signUpRequest);
    const signUpData = await signUpResponse.json();

    if (!signUpData || signUpData.error) {
      return c.json({ error: signUpData?.error?.message || 'Failed to create user' }, 400);
    }

    // The userCreated event will handle role update, but we need to ensure suspended/deleted are set
    const userId = signUpData.user?.id;
    if (!userId) {
      // If user object not in response, try to find by email
      const foundUser = await prisma.user.findUnique({
        where: { email },
      });
      if (!foundUser) {
        return c.json({ error: 'User created but ID not found' }, 500);
      }
      
      const newUser = await prisma.user.update({
        where: { id: foundUser.id },
        data: {
          role: userRole,
          suspended: false,
          deleted: false,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          suspended: true,
          deleted: true,
          createdAt: true,
          emailVerified: true,
        },
      });
      return c.json({ success: true, user: newUser }, 201);
    }

    const newUser = await prisma.user.update({
      where: { id: userId },
      data: {
        role: userRole,
        suspended: false,
        deleted: false,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        suspended: true,
        deleted: true,
        createdAt: true,
        emailVerified: true,
      },
    });

    return c.json({ success: true, user: newUser }, 201);
  } catch (error) {
    console.error('Error creating user:', error);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

export default createUser;

