import { defineConfig } from 'vite';
export default defineConfig({base:'./',worker:{format:'es'},build:{manifest:true,target:'es2022'}});
