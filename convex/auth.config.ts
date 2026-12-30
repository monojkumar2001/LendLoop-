export default {
  providers: [
    {
      // Clerk JWT template named "convex" (see README setup steps).
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN,
      applicationID: "convex",
    },
  ],
};
