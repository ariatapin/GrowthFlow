const config = {
  devIndicators: false,
  poweredByHeader: false,
  experimental: { cpus: 2 },
  turbopack: { root: process.cwd() },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          {
            key: 'Content-Security-Policy',
            value:
              "connect-src 'self' ws://127.0.0.1:* ws://localhost:*; img-src 'self' data: blob:; font-src 'self'; frame-ancestors 'none'; form-action 'self'; object-src 'none'",
          },
        ],
      },
    ]
  },
}

export default config
