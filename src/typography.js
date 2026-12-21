// Apply to plain copy only, before the browser lays out lines.
const shortWords =
  /(?<=^|[\s(«„“—])(в|во|у|к|ко|о|об|обо|от|ото|с|со|по|под|подо|над|надо|за|из|из-за|из-под|до|для|про|при|без|на|перед|передо|между|через|после|около|возле|ради|среди|вокруг|вместо|вдоль|кроме|сквозь|вне|и|а|но|не|или) +(?=\S)/giu;

module.exports = function typography(text) {
  return text?.replace(shortWords, "$1\u00a0");
};
