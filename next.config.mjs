export default {
  outputFileTracingRoot: process.cwd(),
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
};
