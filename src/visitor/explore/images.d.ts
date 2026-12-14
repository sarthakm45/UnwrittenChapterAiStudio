/*
  Vite resolves these bundled image imports to hashed URLs. The declaration
  keeps TypeScript honest without adding a global Vite ambient type file.
*/
declare module "*.jpg" {
  const src: string;
  export default src;
}
