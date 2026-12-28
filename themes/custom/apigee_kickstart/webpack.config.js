const path = require('path');
const autoprefixer = require('autoprefixer');
const BrowserSyncPlugin = require('browser-sync-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

const proxy = 'http://ks.test';

/**
 * Removes empty JS wrapper files emitted for CSS-only entry points.
 */
class RemoveEmptyCssScriptsPlugin {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap('RemoveEmptyCssScriptsPlugin', (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: 'RemoveEmptyCssScriptsPlugin',
          stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_SUMMARIZE,
        },
        (assets) => {
          for (const name of Object.keys(assets)) {
            if (name.startsWith('css/') && (name.endsWith('.js') || name.endsWith('.js.LICENSE.txt'))) {
              compilation.deleteAsset(name);
            }
          }
        }
      );
    });
  }
}

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    mode: isProduction ? 'production' : 'development',
    devtool: false,
    entry: {
      'js/apigee-kickstart.script': './src/js/apigee-kickstart.script.js',
      'js/apigee-kickstart.commerce.authnet': './src/js/apigee-kickstart.commerce.authnet.js',
      'js/apigee-kickstart.commerce.stripe': './src/js/apigee-kickstart.commerce.stripe.js',
      'js/modernizr': './src/js/modernizr.js',
      'css/apigee-kickstart.style': './src/sass/apigee-kickstart.style.scss',
      'css/apigee-kickstart.smartdocs': './src/sass/apigee-kickstart.smartdocs.scss',
      'css/apigee-kickstart.monetization': './src/sass/apigee-kickstart.monetization.scss',
      'css/apigee-kickstart.monetization.add-credit': './src/sass/apigee-kickstart.monetization.add-credit.scss',
    },
    output: {
      path: path.resolve(__dirname, 'assets'),
      filename: '[name].js',
      publicPath: '/',
      pathinfo: false,
    },
    module: {
      rules: [
        {
          test: /\.scss$/,
          use: [
            MiniCssExtractPlugin.loader,
            {
              loader: 'css-loader',
              options: {
                url: false,
                sourceMap: false,
                importLoaders: 2,
              },
            },
            {
              loader: 'postcss-loader',
              options: {
                sourceMap: false,
                postcssOptions: {
                  plugins: [autoprefixer()],
                },
              },
            },
            {
              loader: 'sass-loader',
              options: {
                sourceMap: false,
                sassOptions: {
                  precision: 8,
                  outputStyle: isProduction ? 'compressed' : 'expanded',
                },
              },
            },
          ],
        },
      ],
    },
    plugins: [
      new MiniCssExtractPlugin({
        filename: '[name].css',
      }),
      new RemoveEmptyCssScriptsPlugin(),
      new BrowserSyncPlugin(
        {
          host: 'localhost',
          port: 3000,
          proxy,
          files: ['assets/js/**/*.js', 'assets/css/**/*.css'],
          stream: true,
        },
        {
          reload: false,
        }
      ),
    ],
    performance: {
      hints: false,
    },
    stats: {
      preset: 'errors-warnings',
    },
  };
};
