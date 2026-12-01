import type {NextConfig} from "next";
import createNextIntlPlugin from "next-intl/plugin";

const renamedBeforeFormerSlugs = [
  ["culture-recit-de-vie", "creativite-mindfulness"],
  ["serenite-sommeil", "neuro-training"],
];

const nextConfig: NextConfig = {
  output: "standalone",
  async redirects() {
    return renamedBeforeFormerSlugs.flatMap(([from, to]) =>
      ["", "/en"].map((prefix) => ({
        source: `${prefix}/poles/${from}`,
        destination: `${prefix}/poles/${to}`,
        permanent: true,
      })),
    );
  },
  allowedDevOrigins: ["127.0.0.1"],
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
