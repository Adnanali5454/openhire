import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import env from './env';
import prisma from './database';

// ─── Google Strategy ──────────────────────────────────────────────────────

if (env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        callbackURL: env.GOOGLE_OAUTH_CALLBACK || `${env.API_BASE_URL}/api/v1/auth/google/callback`,
        scope: ['openid', 'email', 'profile'],
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) return done(new Error('No email from Google'), false);

          // Check if user exists by googleId
          let user = await prisma.user.findFirst({
            where: { googleId: profile.id },
            include: { profile: true },
          });

          if (!user) {
            // Check if account exists with this email
            user = await prisma.user.findUnique({
              where: { email },
              include: { profile: true },
            });

            if (user) {
              // Link Google to existing account
              user = await prisma.user.update({
                where: { id: user.id },
                data: {
                  googleId: profile.id,
                  googleAccessToken: accessToken,
                  googleRefreshToken: refreshToken,
                  emailVerified: true,
                  status: 'ACTIVE',
                },
                include: { profile: true },
              });
            } else {
              // Create new account via Google
              const firstName = profile.name?.givenName || profile.displayName?.split(' ')[0] || 'User';
              const lastName = profile.name?.familyName || profile.displayName?.split(' ').slice(1).join(' ') || '';

              // Upsert FREE plan for JOB_SEEKER — safe even without prior seed
              const freePlan = await prisma.subscriptionPlan.upsert({
                where: { tier_role: { tier: 'FREE', role: 'JOB_SEEKER' } },
                update: {},
                create: { tier: 'FREE', role: 'JOB_SEEKER', name: 'Free', price: 0, interval: 'month', features: {}, limits: {} },
              });

              user = await prisma.user.create({
                data: {
                  email,
                  role: 'JOB_SEEKER',
                  status: 'ACTIVE',
                  emailVerified: true,
                  googleId: profile.id,
                  googleAccessToken: accessToken,
                  googleRefreshToken: refreshToken,
                  profile: {
                    create: {
                      firstName,
                      lastName,
                      avatarUrl: profile.photos?.[0]?.value,
                    },
                  },
                  ...(freePlan
                    ? {
                        subscription: {
                          create: {
                            planId: freePlan.id,
                            status: 'ACTIVE',
                            currentPeriodStart: new Date(),
                            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                          },
                        },
                      }
                    : {}),
                },
                include: { profile: true },
              });
            }
          } else {
            // Refresh tokens on each login
            user = await prisma.user.update({
              where: { id: user.id },
              data: {
                googleAccessToken: accessToken,
                googleRefreshToken: refreshToken,
                lastLoginAt: new Date(),
              },
              include: { profile: true },
            });
          }

          return done(null, user);
        } catch (error) {
          return done(error as Error, false);
        }
      }
    )
  );
}

export default passport;
