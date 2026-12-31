# Website font

`SourceHanSansCN-site.woff` is a subset of Adobe's Source Han Sans CN Regular.
It contains the characters in the website's `index.html` at the time of
generation. It is distributed under the adjacent SIL Open Font License.

When the website text changes, regenerate the subset from the original font
with fontTools, then check that its character map covers the updated text.
Characters outside the subset use the CSS fallback fonts.

```sh
pyftsubset SourceHanSansCN-Regular.otf --text-file=index.html --output-file=assets/fonts/SourceHanSansCN-site.woff --flavor=woff --layout-features='*' --name-IDs='*' --name-legacy --name-languages='*'
```

Source: https://github.com/adobe-fonts/source-han-sans
