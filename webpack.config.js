const path = require("path");
module.exports = {
  mode: "production",
  optimization: { minimize: false },
  entry: "./src/main.jsx",
  output: { path: path.resolve(__dirname, "dist"), filename: "main.js" },
  module: {
    rules: [
      {
        test: /\.jsx$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: { presets: ["@babel/preset-react"] },
        },
      },
    ],
  },
};
