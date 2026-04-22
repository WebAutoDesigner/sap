module.exports = function (eleventyConfig) {
  eleventyConfig.ignores.add("src/**/*.njk");

  return {
    dir: {
      input: "src",
      output: "site",
      data: "../_data",
      includes: "../_includes"
    },
    htmlTemplateEngine: false,
    markdownTemplateEngine: "njk"
  };
};
