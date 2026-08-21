import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";

const handler = NextAuth({
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      // Initial sign in
      if (account && account.provider === "google") {
        try {
          // Send the Google id_token to our Express backend
          const res = await fetch("http://localhost:8080/auth/login", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              token: account.id_token,
            }),
          });
          
          if (!res.ok) {
            throw new Error("Failed to authenticate with backend");
          }

          const data = await res.json();
          // Save the custom JWT returned from backend into the NextAuth token
          token.backendJwt = data.token;
          token.user = data.user;
        } catch (error) {
          console.error("Error exchanging token with backend:", error);
        }
      }
      return token;
    },
    async session({ session, token }) {
      // Pass the backend JWT to the client session
      if (token.backendJwt) {
        session.backendJwt = token.backendJwt;
        session.user.id = token.user?._id;
      }
      return session;
    },
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };
