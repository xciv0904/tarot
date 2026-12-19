// Run the original timing engine away from the UI thread.
importScripts('../assets/vendor/astronomy-engine-2.1.19.min.js','data/card-images.js','data/reading-data.js',
  'data/astrology-core-data.js','data/relationship-timing.js','data/astro-advanced.js?v=107');
self.onmessage = function(event) {
  var result = RelationshipTimingEngine.buildTimeline(event.data);
  self.postMessage(result.ranges.recent.map(function(p) {
    return {date:p.peakDate.slice(0,10), title:p.title, meaning:p.meaning};
  }));
};
