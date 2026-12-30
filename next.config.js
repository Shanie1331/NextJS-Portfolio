module.exports = {
  images: {
    unoptimized: true,
  },
  // The old site had separate pages. Keep their links alive by pointing them at the new sections.
  async redirects() {
    return [
      { source: "/skills", destination: "/#stack", permanent: false },
      { source: "/experience", destination: "/#experience", permanent: false },
      { source: "/projects", destination: "/#work", permanent: false },
      { source: "/resume", destination: "/#contact", permanent: false },
    ];
  },
};
