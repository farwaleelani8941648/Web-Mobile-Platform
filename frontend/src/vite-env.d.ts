/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  // Add other env variables here as needed
}

declare module '*.css' {
  const content: string;
  export default content;
}

declare module 'reactflow/dist/style.css' {
  const content: string;
  export default content;
}

declare module '../App.css' {
  const content: string;
  export default content;
}

