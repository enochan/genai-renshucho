(function (global) {
  var KEY = "ai-renshucho-progress-v1";

  function empty() {
    return { version: 1, cleared: {} };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return empty();
      var data = JSON.parse(raw);
      if (!data || typeof data !== "object" || !data.cleared || typeof data.cleared !== "object") {
        return empty();
      }
      return { version: 1, cleared: data.cleared };
    } catch (error) {
      return empty();
    }
  }

  function save(data) {
    localStorage.setItem(KEY, JSON.stringify(data));
  }

  function isCleared(id) {
    return Boolean(load().cleared[id]);
  }

  function clearStage(id) {
    var data = load();
    data.cleared[id] = { at: new Date().toISOString() };
    save(data);
  }

  function reset() {
    localStorage.removeItem(KEY);
  }

  global.Progress = {
    KEY: KEY,
    load: load,
    isCleared: isCleared,
    clearStage: clearStage,
    reset: reset
  };
})(window);
