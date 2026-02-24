/* eslint-disable @typescript-eslint/no-var-requires */
const path = require("path");

/** @type {import('webpack').Configuration[]} */
module.exports = [
  //
  // 1) Extension backend (Node)
  //
  {
    name: "extension",
    target: "node",
    mode: "production",
    entry: "./src/extension.ts",
    output: {
      path: path.resolve(__dirname, "dist"),
      filename: "extension.js",
      libraryTarget: "commonjs2"
    },
    devtool: "source-map",
    externals: {
      vscode: "commonjs vscode"
    },
    resolve: {
      extensions: [".ts", ".js"]
    },
    module: {
      rules: [
        {
          test: /\.ts$/,
          exclude: /node_modules/,
          use: {
            loader: "ts-loader",
            options: { transpileOnly: true }
          }
        }
      ]
    }
  },

  //
  // 2) Webview React bundle (Browser)
  //
  {
    name: "webview",
    target: "web",
    mode: "production",
    entry: "./src/webview/sidebarMain.tsx",
    output: {
      path: path.resolve(__dirname, "media"),
      filename: "sidebar.js"
    },
    devtool: false,
    resolve: {
      extensions: [".ts", ".tsx", ".js", ".css"]
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          use: {
            loader: "ts-loader",
            options: {
              transpileOnly: true,
              compilerOptions: {
                jsx: "react-jsx"
              }
            }
          }
        },
        {
          test: /\.css$/,
          use: ["style-loader", "css-loader"]
        }
      ]
    }
  }
];