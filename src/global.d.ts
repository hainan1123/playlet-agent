declare namespace NodeJS {
  interface ProcessEnv {
    PORT?: string;
    OPENAI_API_KEY?: string;
  }
}

declare const process: {
  env: NodeJS.ProcessEnv;
};