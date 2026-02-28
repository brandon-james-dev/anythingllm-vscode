/* eslint-disable @typescript-eslint/no-var-requires */
const path = require("path");

const isProd = process.env.NODE_ENV === "production";

/** @type {import('webpack').Configuration[]} */
module.exports = [
    //
    // 1) Extension backend (Node)
    //
    {
        name: "extension",
        target: "node",
        mode: isProd ? "production" : "development",
        entry: "./src/extension.ts",
        output: {
            path: path.resolve(__dirname, "dist"),
            filename: "extension.js",
            libraryTarget: "commonjs2"
        },
        devtool: isProd ? false : "source-map",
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
        mode: isProd ? "production" : "development",
        entry: "./src/webview/sidebarMain.tsx",
        output: {
            path: path.resolve(__dirname, "media"),
            filename: "sidebar.js"
        },
        devtool: isProd ? false : "source-map",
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
                },
                {
                    test: /\.(png|jpg|jpeg|gif|svg)$/i,
                    type: "asset/resource"
                }
            ]
        }
    }
];