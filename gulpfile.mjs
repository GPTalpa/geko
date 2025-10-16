import { src, dest, watch, series, parallel } from "gulp";
import htmlmin from "gulp-htmlmin";
import cleanCSS from "gulp-clean-css";
import uglify from "gulp-uglify";
import imagemin from "gulp-imagemin";
import mozjpeg from "imagemin-mozjpeg";
import optipng from "imagemin-optipng";
import svgo from "imagemin-svgo";
import postcss from "gulp-postcss";
import autoprefixer from "autoprefixer";
import browsersync from "browser-sync";
import newer from "gulp-newer";
import fs from "fs";
import path from "path";

// Один глобальный инстанс
const bs = browsersync.create();

// Пути
const paths = {
  html: { src: "src/**/*.{html,htm}", dest: "dist/" },
  css: { src: "src/assets/css/**/*.css", dest: "dist/assets/css/" },
  js: { src: "src/assets/js/**/*.js", dest: "dist/assets/js/" },
  images: {
    src: "src/assets/images/**/*.{jpg,jpeg,png,svg,gif,webp}",
    dest: "dist/assets/images/",
  },
};

// HTML
export function html() {
  return src(paths.html.src, { base: "src" })
    .pipe(htmlmin({ collapseWhitespace: true }))
    .pipe(dest(paths.html.dest))
    .pipe(bs.stream()); // <- используем глобальный инстанс
}

// CSS
export function css() {
  return src(paths.css.src, { base: "src/assets/css" })
    .pipe(postcss([autoprefixer()]))
    .pipe(cleanCSS({ level: 2 }))
    .pipe(dest(paths.css.dest))
    .pipe(bs.stream());
}

//FONTS
export function fonts() {
  const srcDir = "src/fonts";
  const destDir = "dist/fonts";

  fs.mkdirSync(destDir, { recursive: true });

  fs.readdirSync(srcDir).forEach((file) => {
    const srcFile = path.join(srcDir, file);
    const destFile = path.join(destDir, file);
    if (fs.existsSync(srcFile)) {
      fs.copyFileSync(srcFile, destFile);
    }
  });

  return Promise.resolve();
}

// JS
export function js() {
  return src(paths.js.src, { base: "src/assets/js" })
    .pipe(uglify())
    .pipe(dest(paths.js.dest))
    .pipe(bs.reload({ stream: true })); // <- глобальный инстанс
}

// Images
export function images() {
  return src(paths.images.src, { base: "src/assets/images" })
    .pipe(newer(paths.images.dest))
    .pipe(
      imagemin([
        mozjpeg({ quality: 75, progressive: true }),
        optipng({ optimizationLevel: 5 }),
        svgo(),
      ])
    )
    .pipe(dest(paths.images.dest))
    .pipe(bs.stream());
}

// Server
export function serve() {
  bs.init({
    server: { baseDir: "dist" }, // основной рынок
    port: 3000,
    open: true,
  });

  watch(paths.html.src, html);
  watch(paths.css.src, css);
  watch(paths.js.src, js);
  watch(paths.images.src, images);
}

// Сборка
export const build = series(parallel(html, css, js, images, fonts));
export const dev = series(build, serve);

export default dev;
