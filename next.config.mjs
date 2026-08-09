/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  allowedDevOrigins: ['profound-holy-emu.ngrok-free.app'],
  images: {
    remotePatterns: [
      // Placeholders temporales para banners/portadas mientras no exista
      // el panel administrativo con subida real de imagenes (Supabase Storage).
      { protocol: 'https', hostname: 'picsum.photos' },
      { protocol: 'https', hostname: 'fastly.picsum.photos' },
    ],
  },
};

export default nextConfig;
