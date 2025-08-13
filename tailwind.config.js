/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}", // 如果你使用 Expo Router
    "./components/**/*.{js,jsx,ts,tsx}", // 如果你有 components 文件夹
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {},
  },
  plugins: [],
};
