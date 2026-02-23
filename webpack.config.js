// webpack.config.js
/* eslint-disable @typescript-eslint/no-var-requires */
const path = require("path");

/** @type {import('webpack').Configuration[]} */
module.exports = [
    // Extension (Node) bundle
    {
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
                    use: [
                        {
                            loader: "ts-loader",
                            options: {
                                transpileOnly: true
                            }
                        }
                    ]
                }
            ]
        }
    },

    // Webview (browser) bundle
    {
        target: "web",
        mode: "production",
        entry: "./src/webview/sidebarMain.ts",
        output: {
            path: path.resolve(__dirname, "media"),
            filename: "sidebar.js"
        },
        devtool: "source-map",
        resolve: { extensions: [".ts", ".tsx", ".js"] },
            module: {
            rules: [
                { test: /\.tsx?$/, use: "ts-loader" },
                { test: /\.css$/, use: ["style-loader", "css-loader"] }
            ]
        },

        module: {
            rules: [
                {
                    test: /\.ts$/,
                    exclude: /node_modules/,
                    use: [
                        {
                            loader: "ts-loader",
                            options: { transpileOnly: true }
                        }
                    ]
                },
                {
                    test: /\.css$/,
                    use: ["style-loader", "css-loader"]
                }
            ]
        }
    }
];