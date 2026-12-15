import type { NextConfig } from "next";
import { BASE_PATH } from "./app/base-path";

const nextConfig: NextConfig = {
  // O site vive em mateuzzp.com/portfolio; a raiz do domínio é a página da bio.
  basePath: BASE_PATH,
};

export default nextConfig;
