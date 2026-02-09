// import CredentialsProvider from 'next-auth/providers/credentials';
// import GoogleProvider from 'next-auth/providers/google';
// import type { AuthOptions } from 'next-auth';
// import axiosInstance from '@/lib/axios';
// import { IUser } from '@/types/user';

// export const authOptions: AuthOptions = {
//   session: {
//     strategy: 'jwt',
//     maxAge: 24 * 60 * 60,
//   },

//   jwt: {
//     maxAge: 24 * 60 * 60,
//   },
//   useSecureCookies: process.env.NODE_ENV === 'production',
//   pages: {
//     signIn: '/login',
//     signOut: '/logout',
//     error: '/404',
//   },

//   secret: process.env.NEXT_PUBLIC_JWT_SECRET,

//   providers: [
//     CredentialsProvider({
//       name: 'Credentials',
//       credentials: {
//         email: {},
//         password: {},
//       },

//       async authorize(credentials) {
//         try {
//           const res = await axiosInstance.post(
//             '/api/auth/login',
//             credentials
//           );
//           if (res.status) {
//             // console.log(res.data)
//             cookies().set('__bsg_session', res.data.token, {
//               expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
//               httpOnly: true,
//               secure: process.env.NODE_ENV === 'production',
//               sameSite: 'lax',
//               path: '/',
//             });
//             cookies().set(
//               '__verified',
//               res.data.user.email_verified_at,
//               {
//                 expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
//                 httpOnly: true,
//                 secure: process.env.NODE_ENV === 'production',
//                 sameSite: 'lax',
//                 path: '/',
//               }
//             );
//             return res.data;
//           }
//         } catch (error) {
//           // @ts-ignore
//           // console.log(error);
//           throw new Error(error?.response.data.message);
//         }
//       },
//     }),

//     GoogleProvider({
//       clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '',
//       clientSecret: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SECRET || '',
//     }),
//   ],

//   callbacks: {
//     async jwt({ token, user, trigger, session }) {
//       // Initial login
//       if (user) {
//         token.user = user;
//         token.accessToken = (user as any).accessToken;
//       }

//       // Session updates
//       if (trigger === 'update' && session?.user) {
//         token.user = session.user;
//       }

//       return token;
//     },

//     async session({ session, token }) {
//       const user = token.user as IUser;

//       if (user) {
//         session.user = {
//           id: user.id + '',
//           firstName: user.fname,
//           lastName: user.lname,
//           name: `${user.fname} ${user.lname}`,
//           email: user.email,
//           image: user.avatar,
//           verified: user.email_verified_at,
//           createdAt: user.created_at,
//         } as any;

//         (session as any).accessToken = token.accessToken;
//       }

//       return session;
//     },

//     async signIn() {
//       return true;
//     },
//   },
// };


import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import type { AuthOptions } from 'next-auth';
import axiosInstance from '@/lib/axios';
import { IUser } from '@/types/user';

export const authOptions: AuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60,
  },

  jwt: {
    maxAge: 24 * 60 * 60,
  },

  pages: {
    signIn: '/login',
    signOut: '/logout',
    error: '/404',
  },

  secret: process.env.NEXTAUTH_SECRET || process.env.NEXT_PUBLIC_JWT_SECRET,

  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: {},
        password: {},
      },

      async authorize(credentials) {
        try {
          const res = await axiosInstance.post('/api/auth/login', credentials);

          if (!res.data) return null;

          // Return ONLY data you want embedded in the JWT
          return {
            ...res.data.user,
            accessToken: res.data.token,
          };
        } catch (error: any) {
          throw new Error(error?.response?.data?.message || 'Login failed');
        }
      },
    }),

    // @ts-expect-error - Type mismatch due to pnpm dependency resolution, but works at runtime
    GoogleProvider({
      clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '',
      clientSecret: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_SECRET ?? '',
    }),
  ],

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Initial login
      if (user) {
        token.user = user;
        token.accessToken = (user as any).accessToken;
      }

      // Session updates
      if (trigger === 'update' && session?.user) {
        token.user = session.user;
      }

      return token;
    },

    async session({ session, token }) {
      const user = token.user as IUser;

      if (user) {
        session.user = {
          id: user.id + '',
          firstName: user.fname,
          lastName: user.lname,
          name: `${user.fname} ${user.lname}`,
          email: user.email,
          image: user.avatar,
          verified: user.email_verified_at,
          createdAt: user.created_at,
        } as any;

        (session as any).accessToken = token.accessToken;
      }

      return session;
    },

    async signIn() {
      return true;
    },
  },
};